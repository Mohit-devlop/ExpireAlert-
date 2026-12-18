import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const patchEventSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  eventDate: z.string().optional(),
  reminderDays: z.string().optional(),
  status: z.enum(["UPCOMING", "COMPLETED", "OVERDUE"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.expiryEvent.findFirst({
    where: { id, workspaceId: { in: ctx.workspaces.map((w) => w.id) } },
  });
  if (!existing) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const body = await req.json();
  const parsed = patchEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const d = parsed.data;
  const updated = await prisma.expiryEvent.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.eventDate !== undefined ? { eventDate: new Date(d.eventDate) } : {}),
      ...(d.reminderDays !== undefined ? { reminderDays: d.reminderDays } : {}),
      ...(d.status !== undefined
        ? { status: d.status, completedAt: d.status === "COMPLETED" ? new Date() : null }
        : {}),
    },
  });

  return NextResponse.json({ event: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.expiryEvent.findFirst({
    where: { id, workspaceId: { in: ctx.workspaces.map((w) => w.id) } },
  });
  if (!existing) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  await prisma.expiryEvent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
