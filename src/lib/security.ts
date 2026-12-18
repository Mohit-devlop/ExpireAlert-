import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "./prisma";

const PRIVATE_STORAGE_ROOT = path.join(process.cwd(), "storage", "private-docs");

function getEncryptionKey(): Buffer {
  const raw = process.env.STORAGE_ENCRYPTION_KEY || "expirealert-default-dev-key-change-in-production";
  return crypto.createHash("sha256").update(raw).digest();
}

function getSignedUrlSecret(): string {
  return process.env.SIGNED_URL_SECRET || process.env.SESSION_SECRET || "expirealert-dev-signed-secret";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function generateRecoveryCode(): string {
  return `EA-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function saveEncryptedFile(
  documentId: string,
  buffer: Buffer
): Promise<{ storageKey: string; iv: string; tag: string }> {
  await fs.mkdir(PRIVATE_STORAGE_ROOT, { recursive: true });
  const iv = crypto.randomBytes(12);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const tag = cipher.getAuthTag();

  const safeName = `${documentId}-${crypto.randomBytes(6).toString("hex")}.enc`;
  const fullPath = path.join(PRIVATE_STORAGE_ROOT, safeName);
  await fs.writeFile(fullPath, encrypted);

  return {
    storageKey: safeName,
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
  };
}

export async function readEncryptedFile(
  storageKey: string,
  ivHex: string,
  tagHex: string
): Promise<Buffer> {
  const safeName = path.basename(storageKey);
  const fullPath = path.join(PRIVATE_STORAGE_ROOT, safeName);
  const encrypted = await fs.readFile(fullPath);

  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}

export async function deleteEncryptedFile(storageKey: string | null | undefined): Promise<void> {
  if (!storageKey) return;
  const safeName = path.basename(storageKey);
  const fullPath = path.join(PRIVATE_STORAGE_ROOT, safeName);
  try {
    await fs.unlink(fullPath);
  } catch {
    // File may already be absent
  }
}

export function createSignedFileToken(documentId: string, userId: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${documentId}.${userId}.${exp}`;
  const sig = crypto.createHmac("sha256", getSignedUrlSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

export function verifySignedFileToken(
  token: string,
  expectedDocumentId: string
): { valid: boolean; userId?: string; reason?: string } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(".");
    if (parts.length !== 4) return { valid: false, reason: "Malformed token" };
    const [docId, userId, expStr, sig] = parts;
    if (docId !== expectedDocumentId) return { valid: false, reason: "Document mismatch" };
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) {
      return { valid: false, reason: "Signed link expired" };
    }
    const payload = `${docId}.${userId}.${expStr}`;
    const expectedSig = crypto.createHmac("sha256", getSignedUrlSecret()).update(payload).digest("hex");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return { valid: false, reason: "Invalid signature" };
    }
    return { valid: true, userId };
  } catch {
    return { valid: false, reason: "Invalid token" };
  }
}

// Rate limiter store (sliding window)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  limit = 15,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    const next = { count: 1, resetAt: now + windowMs };
    rateLimitStore.set(key, next);
    return { allowed: true, remaining: limit - 1, resetAt: next.resetAt };
  }
  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }
  entry.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - entry.count), resetAt: entry.resetAt };
}

// Payment Safety Guard: never store UPI PINs, CVVs, passwords, OTPs, or raw 13-19 digit card PANs
export function validateNoRawPaymentSecrets(text: string | null | undefined): string | null {
  if (!text) return null;
  const cleaned = text.replace(/[\s-]/g, "");
  if (/(?<!\d)\d{13,19}(?!\d)/.test(cleaned)) {
    return "Raw credit/debit card numbers cannot be stored for security reasons.";
  }
  if (/\b(cvv|cvc|upi\s*pin|mpin|atm\s*pin|otp|password)\b/i.test(text)) {
    return "Never enter CVV, UPI PIN, ATM PIN, OTP, or password values.";
  }
  return null;
}

export async function writeAuditLog(params: {
  userId?: string | null;
  workspaceId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        workspaceId: params.workspaceId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ?? null,
        detailsJson: params.details ? JSON.stringify(params.details) : null,
      },
    });
  } catch (err) {
    console.error("[AuditLog error]", err);
  }
}
