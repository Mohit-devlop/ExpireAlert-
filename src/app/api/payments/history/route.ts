import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const history = await prisma.paymentHistory.findMany({
    where: {
      recurringPayment: {
        workspaceId: ctx.activeWorkspace.id,
      },
    },
    include: {
      recurringPayment: {
        select: { id: true, name: true, category: true, autoPayEnabled: true, frequency: true },
      },
    },
    orderBy: { paidDate: "desc" },
    take: 200,
  });

  return NextResponse.json({ history });
}
