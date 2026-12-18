import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageWorkspace, getAuthContext, getRequestMeta } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

const familySchema = z.object({
  workspaceId: z.string().optional(),
  fullName: z.string().trim().min(2).max(80),
  relationship: z.string().trim().min(2).max(40),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(24).optional(),
  notes: z.string().trim().max(300).optional(),
});

async function resolveFamilyWorkspace(ctx: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>, requestedId?: string | null) {
  if (requestedId) {
    const found = ctx.workspaces.find((w) => w.id === requestedId && w.type === "FAMILY");
    if (found) return found;
  }
  if (ctx.activeWorkspace.type === "FAMILY") return ctx.activeWorkspace;
  return ctx.workspaces.find((w) => w.type === "FAMILY") || null;
}

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const wsIdParam = req.nextUrl.searchParams.get("workspaceId");
  const ws = await resolveFamilyWorkspace(ctx, wsIdParam);
  if (!ws) {
    return NextResponse.json({ workspace: null, members: [], documents: [], tasks: [] });
  }

  const [members, documents, tasks] = await Promise.all([
    prisma.familyMember.findMany({
      where: { workspaceId: ws.id },
      include: {
        documents: {
          where: { deletedAt: null },
          orderBy: { expiryDate: "asc" },
        },
        renewalTasks: {
          include: { document: { select: { title: true, expiryDate: true } } },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.document.findMany({
      where: { workspaceId: ws.id, deletedAt: null },
      include: { familyMember: true },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.renewalTask.findMany({
      where: { document: { workspaceId: ws.id, deletedAt: null } },
      include: {
        document: { select: { id: true, title: true, documentType: true, expiryDate: true } },
        assignedFamily: true,
      },
    }),
  ]);

  return NextResponse.json({ workspace: ws, members, documents, tasks });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = familySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  let ws = await resolveFamilyWorkspace(ctx, parsed.data.workspaceId);
  if (!ws) {
    const created = await prisma.workspace.create({
      data: {
        name: "Family Vault",
        type: "FAMILY",
        ownerId: ctx.user.id,
        members: { create: { userId: ctx.user.id, role: "OWNER" } },
      },
    });
    ws = { id: created.id, name: created.name, type: created.type, memberRole: "OWNER" };
  }

  if (!canManageWorkspace(ws.memberRole)) {
    return NextResponse.json({ error: "Admin or owner role required" }, { status: 403 });
  }

  const member = await prisma.familyMember.create({
    data: {
      workspaceId: ws.id,
      fullName: parsed.data.fullName,
      relationship: parsed.data.relationship,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      notes: parsed.data.notes || null,
    },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: ws.id,
    action: "FAMILY_MEMBER_CREATE",
    entityType: "FAMILY_MEMBER",
    entityId: member.id,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ member, workspace: ws }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await prisma.familyMember.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ws = ctx.workspaces.find((w) => w.id === existing.workspaceId);
  if (!ws || !canManageWorkspace(ws.memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.familyMember.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
