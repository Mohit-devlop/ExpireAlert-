import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import { saveEncryptedFile, writeAuditLog } from "@/lib/security";
import { getExpiryStatus, getRenewalGuidance } from "@/lib/constants";
import { runNotificationSweep } from "@/lib/notifications";

const ALLOWED_MIMES = new Set(["application/pdf", "image/jpeg", "image/jpg", "image/png"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const createDocSchema = z.object({
  categoryGroup: z.enum(["PERSONAL", "BUSINESS", "FINANCIAL"]),
  documentType: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(140),
  holderName: z.string().trim().min(2).max(100),
  documentNumber: z.string().trim().max(80).optional().nullable(),
  issuingAuthority: z.string().trim().max(120).optional().nullable(),
  issueDate: z.string().optional().nullable(),
  dateType: z.enum([
    "EXPIRY_DATE",
    "RENEWAL_DATE",
    "MATURITY_DATE",
    "INSPECTION_DATE",
    "PAYMENT_DUE_DATE",
    "REVIEW_DATE",
    "PERMANENT_RECORD",
  ]),
  expiryDate: z.string().optional().nullable(),
  isPermanent: z.boolean().default(false),
  branch: z.string().trim().max(80).optional().nullable(),
  amount: z.number().nonnegative().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  familyMemberId: z.string().optional().nullable(),
  employeeId: z.string().optional().nullable(),
  reminderOffsets: z.string().trim().default("90,60,30,15,7,3,0"),
  ocrStatus: z.string().default("NONE"),
  ocrProvider: z.string().optional().nullable(),
  ocrRawText: z.string().optional().nullable(),
  extractedFields: z
    .array(
      z.object({
        fieldName: z.string(),
        fieldValue: z.string(),
        confidence: z.number(),
        source: z.string().optional(),
        verified: z.boolean().optional(),
      })
    )
    .optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim().toLowerCase() || "";
  const categoryGroup = sp.get("categoryGroup") || "";
  const statusFilter = sp.get("status") || "";
  const sort = sp.get("sort") || "expiry_asc";

  const docs = await prisma.document.findMany({
    where: {
      workspaceId: ctx.activeWorkspace.id,
      deletedAt: null,
      ...(categoryGroup ? { categoryGroup } : {}),
    },
    include: {
      familyMember: { select: { id: true, fullName: true, relationship: true } },
      employee: { select: { id: true, fullName: true, branch: true } },
      renewalTasks: { select: { id: true, status: true }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  let enriched = docs.map((d) => ({
    ...d,
    expiryMeta: getExpiryStatus(d.expiryDate, d.isPermanent),
  }));

  if (search) {
    enriched = enriched.filter(
      (d) =>
        d.title.toLowerCase().includes(search) ||
        d.documentType.toLowerCase().includes(search) ||
        d.holderName.toLowerCase().includes(search) ||
        (d.documentNumber || "").toLowerCase().includes(search)
    );
  }

  if (statusFilter) {
    enriched = enriched.filter((d) => d.expiryMeta.status === statusFilter);
  }

  if (sort === "expiry_asc") {
    enriched.sort((a, b) => {
      const ad = a.expiryDate ? new Date(a.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
      const bd = b.expiryDate ? new Date(b.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
      return ad - bd;
    });
  } else if (sort === "expiry_desc") {
    enriched.sort((a, b) => {
      const ad = a.expiryDate ? new Date(a.expiryDate).getTime() : 0;
      const bd = b.expiryDate ? new Date(b.expiryDate).getTime() : 0;
      return bd - ad;
    });
  } else if (sort === "title_asc") {
    enriched.sort((a, b) => a.title.localeCompare(b.title));
  }

  return NextResponse.json({
    workspace: ctx.activeWorkspace,
    documents: enriched,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const contentType = req.headers.get("content-type") || "";
    let payloadRaw: Record<string, unknown> = {};
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const jsonStr = formData.get("metadata");
      if (typeof jsonStr !== "string") {
        return NextResponse.json({ error: "Missing metadata JSON" }, { status: 400 });
      }
      payloadRaw = JSON.parse(jsonStr);
      const filePart = formData.get("file");
      if (filePart instanceof File && filePart.size > 0) {
        if (!ALLOWED_MIMES.has(filePart.type)) {
          return NextResponse.json({ error: "Unsupported file format" }, { status: 400 });
        }
        if (filePart.size > MAX_FILE_BYTES) {
          return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 400 });
        }
        uploadedFile = filePart;
      }
    } else {
      payloadRaw = await req.json();
    }

    const parsed = createDocSchema.safeParse(payloadRaw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid document fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const isPermanent = d.isPermanent || d.dateType === "PERMANENT_RECORD";
    const parsedIssueDate = d.issueDate ? new Date(d.issueDate) : null;
    const parsedExpiryDate = !isPermanent && d.expiryDate ? new Date(d.expiryDate) : null;

    if (parsedExpiryDate && Number.isNaN(parsedExpiryDate.getTime())) {
      return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 });
    }

    const category = await prisma.documentCategory.findFirst({
      where: { name: d.documentType },
    });

    const created = await prisma.document.create({
      data: {
        workspaceId: ctx.activeWorkspace.id,
        userId: ctx.user.id,
        categoryId: category?.id ?? null,
        categoryGroup: d.categoryGroup,
        documentType: d.documentType,
        title: d.title,
        holderName: d.holderName,
        documentNumber: d.documentNumber || null,
        issuingAuthority: d.issuingAuthority || null,
        issueDate: parsedIssueDate && !Number.isNaN(parsedIssueDate.getTime()) ? parsedIssueDate : null,
        dateType: d.dateType,
        expiryDate: parsedExpiryDate,
        isPermanent,
        branch: d.branch || null,
        amount: d.amount ?? null,
        notes: d.notes || null,
        familyMemberId: d.familyMemberId || null,
        employeeId: d.employeeId || null,
        reminderOffsets: d.reminderOffsets || "90,60,30,15,7,3,0",
        ocrStatus: d.ocrStatus,
        ocrProvider: d.ocrProvider || null,
        ocrRawText: d.ocrRawText ? d.ocrRawText.slice(0, 8000) : null,
      },
    });

    if (uploadedFile) {
      const buffer = Buffer.from(await uploadedFile.arrayBuffer());
      const enc = await saveEncryptedFile(created.id, buffer);
      await prisma.document.update({
        where: { id: created.id },
        data: {
          fileName: uploadedFile.name,
          fileMimeType: uploadedFile.type,
          fileSize: uploadedFile.size,
          storageKey: enc.storageKey,
          storageProvider: "LOCAL_ENCRYPTED",
          encryptionIv: enc.iv,
          encryptionTag: enc.tag,
        },
      });
    }

    if (d.extractedFields && d.extractedFields.length > 0) {
      await prisma.extractedDocumentField.createMany({
        data: d.extractedFields.map((f) => ({
          documentId: created.id,
          fieldName: f.fieldName,
          fieldValue: f.fieldValue,
          confidence: f.confidence,
          verified: f.verified ?? true,
          source: f.source || "OCR",
        })),
      });
    }

    if (parsedExpiryDate && !isPermanent) {
      await prisma.expiryEvent.create({
        data: {
          workspaceId: ctx.activeWorkspace.id,
          userId: ctx.user.id,
          documentId: created.id,
          title: `${d.title} (${d.documentType})`,
          eventType: d.documentType.includes("FD") || d.documentType.includes("RD") ? "FD_MATURITY" : "DOCUMENT_EXPIRY",
          dateType: d.dateType,
          eventDate: parsedExpiryDate,
          reminderDays: d.reminderOffsets || "90,60,30,15,7,3,0",
          status: parsedExpiryDate < new Date() ? "OVERDUE" : "UPCOMING",
        },
      });

      const guidance = getRenewalGuidance(d.documentType);
      await prisma.renewalTask.create({
        data: {
          documentId: created.id,
          assignedFamilyId: d.familyMemberId || null,
          assignedEmployeeId: d.employeeId || null,
          title: `Renew ${d.title}`,
          status: "NOT_STARTED",
          priority: "MEDIUM",
          checklistJson: JSON.stringify(
            guidance.checklist.map((label, idx) => ({ id: `step-${idx + 1}`, label, done: false }))
          ),
          officialUrl: guidance.officialUrl,
          sourceName: guidance.sourceName,
          lastVerifiedDate: guidance.lastVerifiedDate,
          dueDate: parsedExpiryDate,
        },
      });
    }

    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: ctx.activeWorkspace.id,
      action: "DOC_CREATED",
      entityType: "DOCUMENT",
      entityId: created.id,
      ...getRequestMeta(req),
      details: { title: created.title, documentType: created.documentType, hasFile: Boolean(uploadedFile) },
    });

    runNotificationSweep(ctx.user.id).catch(() => {});

    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    console.error("[Document create error]", err);
    return NextResponse.json({ error: "Failed to save document" }, { status: 500 });
  }
}
