import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { getExpiryStatus, getRenewalGuidance } from "@/lib/constants";

const patchRenewalSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "SUBMITTED", "COMPLETED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  checklistJson: z.string().optional(),
  notes: z.string().max(1000).optional().nullable(),
  assignedFamilyId: z.string().optional().nullable(),
  assignedEmployeeId: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tasks = await prisma.renewalTask.findMany({
    where: {
      document: {
        workspaceId: ctx.activeWorkspace.id,
        deletedAt: null,
      },
    },
    include: {
      document: {
        select: {
          id: true,
          title: true,
          documentType: true,
          categoryGroup: true,
          holderName: true,
          expiryDate: true,
          isPermanent: true,
        },
      },
      assignedFamily: { select: { id: true, fullName: true, relationship: true } },
      assignedEmployee: { select: { id: true, fullName: true, branch: true } },
    },
    orderBy: { dueDate: "asc" },
  });

  const enriched = tasks.map((t) => ({
    ...t,
    expiryMeta: getExpiryStatus(t.document.expiryDate, t.document.isPermanent),
    guidance: getRenewalGuidance(t.document.documentType),
    checklist: (() => {
      try {
        return JSON.parse(t.checklistJson);
      } catch {
        return [];
      }
    })(),
  }));

  return NextResponse.json({ tasks: enriched });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = patchRenewalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid renewal update" }, { status: 400 });
  }

  const d = parsed.data;
  const existing = await prisma.renewalTask.findFirst({
    where: {
      id: d.id,
      document: { workspaceId: { in: ctx.workspaces.map((w) => w.id) } },
    },
  });
  if (!existing) return NextResponse.json({ error: "Renewal task not found" }, { status: 404 });

  const updated = await prisma.renewalTask.update({
    where: { id: d.id },
    data: {
      ...(d.status !== undefined
        ? {
            status: d.status,
            completedAt: d.status === "COMPLETED" ? new Date() : null,
          }
        : {}),
      ...(d.priority !== undefined ? { priority: d.priority } : {}),
      ...(d.checklistJson !== undefined ? { checklistJson: d.checklistJson } : {}),
      ...(d.notes !== undefined ? { notes: d.notes } : {}),
      ...(d.assignedFamilyId !== undefined ? { assignedFamilyId: d.assignedFamilyId } : {}),
      ...(d.assignedEmployeeId !== undefined ? { assignedEmployeeId: d.assignedEmployeeId } : {}),
    },
  });

  return NextResponse.json({ task: updated });
}
