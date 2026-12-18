import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { runNotificationSweep } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  const cronSecret = req.headers.get("x-cron-secret");
  const isCron = Boolean(process.env.CRON_SECRET && cronSecret === process.env.CRON_SECRET);

  if (isCron) {
    const result = await runNotificationSweep();
    return NextResponse.json({ ok: true, ...result });
  }

  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await runNotificationSweep(ctx.user.id);
  return NextResponse.json({ ok: true, ...result });
}
