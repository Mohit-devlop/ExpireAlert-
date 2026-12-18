import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageWorkspace, getAuthContext, getRequestMeta } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

const employeeSchema = z.object({
  workspaceId: z.string().optional(),
  fullName: z.string().trim().min(2).max(80),
  employeeCode: z.string().trim().max(32).optional(),
  department: z.string().trim().max(60).optional(),
  branch: z.string().trim().min(2).max(80).default("Head Office"),
  designation: z.string().trim().max(60).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(24).optional(),
});

async function resolveBusinessWorkspace(ctx: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>, requestedId?: string | null) {
  if (requestedId) {
    const found = ctx.workspaces.find((w) => w.id === requestedId && w.type === "BUSINESS");
    if (found) return found;
  }
  if (ctx.activeWorkspace.type === "BUSINESS") return ctx.activeWorkspace;
  return ctx.workspaces.find((w) => w.type === "BUSINESS") || null;
}

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const wsIdParam = req.nextUrl.searchParams.get("workspaceId");
  const ws = await resolveBusinessWorkspace(ctx, wsIdParam);
  if (!ws) {
    return NextResponse.json({ workspace: null, employees: [], documents: [], branches: [] });
  }

  const [employees, documents, tasks] = await Promise.all([
    prisma.employee.findMany({
      where: { workspaceId: ws.id },
      include: {
        documents: { where: { deletedAt: null }, orderBy: { expiryDate: "asc" } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.document.findMany({
      where: { workspaceId: ws.id, deletedAt: null },
      include: { employee: true },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.renewalTask.findMany({
      where: { document: { workspaceId: ws.id, deletedAt: null } },
      include: {
        document: { select: { id: true, title: true, branch: true, expiryDate: true } },
        assignedEmployee: true,
      },
    }),
  ]);

  const branchSet = new Set<string>();
  employees.forEach((e) => branchSet.add(e.branch));
  documents.forEach((d) => {
    if (d.branch) branchSet.add(d.branch);
  });

  return NextResponse.json({
    workspace: ws,
    employees,
    documents,
    tasks,
    branches: Array.from(branchSet),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = employeeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  let ws = await resolveBusinessWorkspace(ctx, parsed.data.workspaceId);
  if (!ws) {
    const created = await prisma.workspace.create({
      data: {
        name: "Business Compliance Vault",
        type: "BUSINESS",
        ownerId: ctx.user.id,
        members: { create: { userId: ctx.user.id, role: "OWNER" } },
      },
    });
    ws = { id: created.id, name: created.name, type: created.type, memberRole: "OWNER" };
  }

  if (!canManageWorkspace(ws.memberRole)) {
    return NextResponse.json({ error: "Admin or owner role required" }, { status: 403 });
  }

  const employee = await prisma.employee.create({
    data: {
      workspaceId: ws.id,
      fullName: parsed.data.fullName,
      employeeCode: parsed.data.employeeCode || null,
      department: parsed.data.department || null,
      branch: parsed.data.branch,
      designation: parsed.data.designation || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
    },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: ws.id,
    action: "EMPLOYEE_CREATE",
    entityType: "EMPLOYEE",
    entityId: employee.id,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ employee, workspace: ws }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ws = ctx.workspaces.find((w) => w.id === existing.workspaceId);
  if (!ws || !canManageWorkspace(ws.memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.employee.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
