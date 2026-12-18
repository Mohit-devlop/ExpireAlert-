import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { getIntegrationStatus } from "@/lib/integrations";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const unreadNotifications = await prisma.notification.count({
    where: {
      userId: ctx.user.id,
      workspaceId: ctx.activeWorkspace.id,
      isRead: false,
      deliveryStatus: "DELIVERED",
    },
  });

  return NextResponse.json({
    authenticated: true,
    user: ctx.user,
    activeWorkspace: ctx.activeWorkspace,
    workspaces: ctx.workspaces,
    unreadNotifications,
    integrations: getIntegrationStatus(),
  });
}
