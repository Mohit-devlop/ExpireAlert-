import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta, WORKSPACE_COOKIE_NAME } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

const createWsSchema = z.object({
  name: z.string().trim().min(2).max(60),
  type: z.enum(["PERSONAL", "FAMILY", "BUSINESS"]),
  description: z.string().trim().max(240).optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: ctx.user.id },
    include: {
      workspace: {
        include: {
          _count: {
            select: {
              documents: { where: { deletedAt: null } },
              members: true,
              familyMembers: true,
              employees: true,
              recurringPayments: true,
            },
          },
        },
      },
    },
    orderBy: { joinedAt: "asc" },
  });

  return NextResponse.json({
    activeWorkspaceId: ctx.activeWorkspace.id,
    workspaces: memberships.map((m) => ({
      ...m.workspace,
      memberRole: m.role,
    })),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createWsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid workspace input" },
        { status: 400 }
      );
    }

    const ws = await prisma.workspace.create({
      data: {
        name: parsed.data.name,
        type: parsed.data.type,
        description: parsed.data.description || null,
        ownerId: ctx.user.id,
        members: {
          create: { userId: ctx.user.id, role: "OWNER" },
        },
      },
    });

    const meta = getRequestMeta(req);
    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: ws.id,
      action: "WORKSPACE_CREATE",
      entityType: "WORKSPACE",
      entityId: ws.id,
      ...meta,
      details: { name: ws.name, type: ws.type },
    });

    const res = NextResponse.json({ workspace: ws }, { status: 201 });
    res.cookies.set(WORKSPACE_COOKIE_NAME, ws.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("[Workspace create error]", err);
    return NextResponse.json({ error: "Failed to create workspace" }, { status: 500 });
  }
}
