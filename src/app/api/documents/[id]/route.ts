import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import {
  createSignedFileToken,
  deleteEncryptedFile,
  writeAuditLog,
} from "@/lib/security";
import { getExpiryStatus, getRenewalGuidance } from "@/lib/constants";

const updateDocSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  holderName: z.string().trim().min(2).max(100).optional(),
  documentNumber: z.string().trim().max(80).optional().nullable(),
  issuingAuthority: z.string().trim().max(120).optional().nullable(),
  issueDate: z.string().optional().nullable(),
  dateType: z
    .enum([
      "EXPIRY_DATE",
      "RENEWAL_DATE",
      "MATURITY_DATE",
      "INSPECTION_DATE",
      "PAYMENT_DUE_DATE",
      "REVIEW_DATE",
      "PERMANENT_RECORD",
    ])
    .optional(),
  expiryDate: z.string().optional().nullable(),
  isPermanent: z.boolean().optional(),
  branch: z.string().trim().max(80).optional().nullable(),
  amount: z.number().nonnegative().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  reminderOffsets: z.string().trim().optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const doc = await prisma.document.findFirst({
    where: {
      id,
      workspaceId: { in: ctx.workspaces.map((w) => w.id) },
      deletedAt: null,
    },
    include: {
      extractedFields: true,
      expiryEvents: true,
      renewalTasks: true,
      familyMember: true,
      employee: true,
    },
  });

  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  let signedFileUrl: string | null = null;
  if (doc.storageKey) {
    const token = createSignedFileToken(doc.id, ctx.user.id, 300);
    signedFileUrl = `/api/documents/${doc.id}/file?token=${encodeURIComponent(token)}`;
  }

  return NextResponse.json({
    document: {
      ...doc,
      expiryMeta: getExpiryStatus(doc.expiryDate, doc.isPermanent),
      signedFileUrl,
      guidance: getRenewalGuidance(doc.documentType),
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({
    where: {
      id,
      workspaceId: { in: ctx.workspaces.map((w) => w.id) },
      deletedAt: null,
    },
  });
  if (!existing) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  const body = await req.json();
  const parsed = updateDocSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const d = parsed.data;
  const isPermanent =
    d.isPermanent !== undefined
      ? d.isPermanent
      : d.dateType === "PERMANENT_RECORD"
        ? true
        : existing.isPermanent;

  const nextExpiry =
    d.expiryDate !== undefined
      ? d.expiryDate && !isPermanent
        ? new Date(d.expiryDate)
        : null
      : existing.expiryDate;

  const updated = await prisma.document.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.holderName !== undefined ? { holderName: d.holderName } : {}),
      ...(d.documentNumber !== undefined ? { documentNumber: d.documentNumber } : {}),
      ...(d.issuingAuthority !== undefined ? { issuingAuthority: d.issuingAuthority } : {}),
      ...(d.issueDate !== undefined
        ? { issueDate: d.issueDate ? new Date(d.issueDate) : null }
        : {}),
      ...(d.dateType !== undefined ? { dateType: d.dateType } : {}),
      isPermanent,
      expiryDate: nextExpiry,
      ...(d.branch !== undefined ? { branch: d.branch } : {}),
      ...(d.amount !== undefined ? { amount: d.amount } : {}),
      ...(d.notes !== undefined ? { notes: d.notes } : {}),
      ...(d.reminderOffsets !== undefined ? { reminderOffsets: d.reminderOffsets } : {}),
    },
  });

  if (nextExpiry && !isPermanent) {
    await prisma.expiryEvent.updateMany({
      where: { documentId: id },
      data: {
        eventDate: nextExpiry,
        title: `${updated.title} (${updated.documentType})`,
        status: nextExpiry < new Date() ? "OVERDUE" : "UPCOMING",
      },
    });
  }

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: existing.workspaceId,
    action: "DOC_UPDATED",
    entityType: "DOCUMENT",
    entityId: id,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ document: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({
    where: {
      id,
      workspaceId: { in: ctx.workspaces.map((w) => w.id) },
      deletedAt: null,
    },
  });
  if (!existing) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  await deleteEncryptedFile(existing.storageKey);
  await prisma.document.delete({ where: { id } });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: existing.workspaceId,
    action: "DOC_DELETED",
    entityType: "DOCUMENT",
    entityId: id,
    ...getRequestMeta(req),
    details: { title: existing.title },
  });

  return NextResponse.json({ ok: true });
}
