import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageWorkspace, getAuthContext, getRequestMeta } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

const addMemberSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
  workspaceId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const wsId = req.nextUrl.searchParams.get("workspaceId") || ctx.activeWorkspace.id;
  if (!ctx.workspaces.some((w) => w.id === wsId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: wsId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          profile: { select: { fullName: true } },
        },
      },
    },
    orderBy: { joinedAt: "asc" },
  });

  return NextResponse.json({ members });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = addMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const wsId = parsed.data.workspaceId || ctx.activeWorkspace.id;
  const membership = ctx.workspaces.find((w) => w.id === wsId);
  if (!membership || !canManageWorkspace(membership.memberRole)) {
    return NextResponse.json(
      { error: "Only workspace owners or administrators can add members." },
      { status: 403 }
    );
  }

  const invitedUser = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!invitedUser) {
    return NextResponse.json(
      { error: "No registered ExpireAlert AI user found with this email." },
      { status: 404 }
    );
  }

  const member = await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: { workspaceId: wsId, userId: invitedUser.id },
    },
    update: { role: parsed.data.role },
    create: {
      workspaceId: wsId,
      userId: invitedUser.id,
      role: parsed.data.role,
    },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: wsId,
    action: "WORKSPACE_MEMBER_ADDED",
    entityType: "WORKSPACE_MEMBER",
    entityId: member.id,
    ...getRequestMeta(req),
    details: { invitedEmail: parsed.data.email, role: parsed.data.role },
  });

  return NextResponse.json({ member }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memberId = req.nextUrl.searchParams.get("memberId");
  if (!memberId) return NextResponse.json({ error: "memberId required" }, { status: 400 });

  const target = await prisma.workspaceMember.findUnique({ where: { id: memberId } });
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const myMembership = ctx.workspaces.find((w) => w.id === target.workspaceId);
  if (!myMembership || !canManageWorkspace(myMembership.memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (target.role === "OWNER") {
    return NextResponse.json({ error: "Cannot remove workspace owner." }, { status: 400 });
  }

  await prisma.workspaceMember.delete({ where: { id: memberId } });
  return NextResponse.json({ ok: true });
}
