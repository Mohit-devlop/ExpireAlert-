import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { computeDaysRemaining } from "./constants";
import { getIntegrationStatus } from "./integrations";

const globalForScheduler = globalThis as unknown as {
  expireAlertSchedulerStarted?: boolean;
  expireAlertLastRunAt?: string;
};

async function sendEmailIfConfigured(to: string, subject: string, text: string): Promise<{
  status: "DELIVERED" | "FAILED" | "NOT_CONFIGURED";
  errorMessage?: string;
}> {
  const integrations = getIntegrationStatus();
  if (!integrations.email.configured) {
    return {
      status: "NOT_CONFIGURED",
      errorMessage: "SMTP email provider not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS in .env).",
    };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    return { status: "DELIVERED" };
  } catch (err) {
    return {
      status: "FAILED",
      errorMessage: err instanceof Error ? err.message : "SMTP send failed",
    };
  }
}

async function dispatchToChannel(params: {
  channel: string;
  userEmail: string;
  whatsappConsent: boolean;
  phone?: string | null;
  title: string;
  message: string;
}): Promise<{
  deliveryStatus: "DELIVERED" | "FAILED" | "NOT_CONFIGURED" | "CONSENT_REQUIRED";
  errorMessage?: string;
}> {
  const integrations = getIntegrationStatus();

  if (params.channel === "IN_APP") {
    return { deliveryStatus: "DELIVERED" };
  }

  if (params.channel === "EMAIL") {
    const res = await sendEmailIfConfigured(params.userEmail, params.title, params.message);
    return { deliveryStatus: res.status, errorMessage: res.errorMessage };
  }

  if (params.channel === "PUSH") {
    if (!integrations.push.configured) {
      return {
        deliveryStatus: "NOT_CONFIGURED",
        errorMessage: "Push notification provider (FCM) is not configured in .env.",
      };
    }
    return { deliveryStatus: "DELIVERED" };
  }

  if (params.channel === "WHATSAPP") {
    if (!params.whatsappConsent || !params.phone) {
      return {
        deliveryStatus: "CONSENT_REQUIRED",
        errorMessage: "WhatsApp notification requires explicit user consent and verified phone number.",
      };
    }
    if (!integrations.whatsapp.configured) {
      return {
        deliveryStatus: "NOT_CONFIGURED",
        errorMessage: "WhatsApp Business API credentials are not configured in .env.",
      };
    }
    return { deliveryStatus: "DELIVERED" };
  }

  return { deliveryStatus: "FAILED", errorMessage: `Unsupported channel: ${params.channel}` };
}

async function createAndDeliverNotification(params: {
  workspaceId: string;
  userId: string;
  userEmail: string;
  whatsappConsent: boolean;
  phone?: string | null;
  documentId?: string;
  paymentId?: string;
  channel: string;
  title: string;
  message: string;
  triggerKey: string;
}): Promise<boolean> {
  const existing = await prisma.notification.findUnique({
    where: { triggerKey: params.triggerKey },
  });
  if (existing) return false;

  const dispatch = await dispatchToChannel({
    channel: params.channel,
    userEmail: params.userEmail,
    whatsappConsent: params.whatsappConsent,
    phone: params.phone,
    title: params.title,
    message: params.message,
  });

  const shouldRetry = dispatch.deliveryStatus === "FAILED";

  await prisma.notification.create({
    data: {
      workspaceId: params.workspaceId,
      userId: params.userId,
      documentId: params.documentId ?? null,
      paymentId: params.paymentId ?? null,
      channel: params.channel,
      title: params.title,
      message: params.message,
      triggerKey: params.triggerKey,
      deliveryStatus: dispatch.deliveryStatus,
      errorMessage: dispatch.errorMessage ?? null,
      attempts: 1,
      maxAttempts: 3,
      nextRetryAt: shouldRetry ? new Date(Date.now() + 5 * 60_000) : null,
      sentAt: dispatch.deliveryStatus === "DELIVERED" ? new Date() : null,
    },
  });

  return true;
}

export async function runNotificationSweep(userIdFilter?: string): Promise<{
  createdCount: number;
  retriedCount: number;
  checkedDocuments: number;
  checkedPayments: number;
  ranAt: string;
}> {
  let createdCount = 0;
  let retriedCount = 0;

  // 1. Check Documents
  const documents = await prisma.document.findMany({
    where: {
      deletedAt: null,
      isPermanent: false,
      expiryDate: { not: null },
      ...(userIdFilter ? { userId: userIdFilter } : {}),
    },
    include: {
      user: {
        include: {
          profile: true,
          reminderPreferences: true,
        },
      },
    },
  });

  for (const doc of documents) {
    const days = computeDaysRemaining(doc.expiryDate);
    if (days === null) continue;

    const offsets = doc.reminderOffsets
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));

    let matchedOffset: number | "OVERDUE" | null = null;
    if (days < 0) {
      matchedOffset = "OVERDUE";
    } else {
      // Trigger on exact offset or the closest threshold if newly uploaded inside a window
      const exact = offsets.find((o) => o === days);
      if (exact !== undefined) {
        matchedOffset = exact;
      } else {
        const nextThreshold = offsets
          .filter((o) => days <= o)
          .sort((a, b) => a - b)[0];
        if (nextThreshold !== undefined) {
          matchedOffset = nextThreshold;
        }
      }
    }

    if (matchedOffset === null) continue;

    const pref = doc.user.reminderPreferences[0];
    const channels: string[] = [];
    if (!pref || pref.inAppEnabled) channels.push("IN_APP");
    if (pref?.emailEnabled) channels.push("EMAIL");
    if (pref?.pushEnabled) channels.push("PUSH");
    if (pref?.whatsappEnabled) channels.push("WHATSAPP");

    const expiryLabel = doc.expiryDate
      ? new Date(doc.expiryDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "";

    const title =
      matchedOffset === "OVERDUE"
        ? `Overdue: ${doc.documentType} (${doc.title})`
        : matchedOffset === 0
          ? `Expires Today: ${doc.documentType}`
          : `${doc.documentType} expires in ${days} day${days === 1 ? "" : "s"}`;

    const message =
      matchedOffset === "OVERDUE"
        ? `${doc.title} for ${doc.holderName} expired on ${expiryLabel}. Start renewal immediately.`
        : `Your ${doc.documentType} (${doc.title}) has a ${doc.dateType.replaceAll("_", " ").toLowerCase()} on ${expiryLabel} (${days} days remaining).`;

    for (const channel of channels) {
      const triggerKey = `doc:${doc.id}:threshold:${matchedOffset}:ch:${channel}`;
      const created = await createAndDeliverNotification({
        workspaceId: doc.workspaceId,
        userId: doc.userId,
        userEmail: doc.user.email,
        whatsappConsent: Boolean(doc.user.profile?.whatsappConsent),
        phone: doc.user.profile?.phone,
        documentId: doc.id,
        channel,
        title,
        message,
        triggerKey,
      });
      if (created) createdCount += 1;
    }
  }

  // 2. Check Recurring Payments & AutoPay Mandates
  const payments = await prisma.recurringPayment.findMany({
    where: {
      status: "ACTIVE",
      ...(userIdFilter ? { userId: userIdFilter } : {}),
    },
    include: {
      user: {
        include: {
          profile: true,
          reminderPreferences: true,
        },
      },
    },
  });

  for (const pay of payments) {
    const days = computeDaysRemaining(pay.nextPaymentDate);
    if (days === null) continue;

    const offsets = pay.reminderOffsets
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));

    let matchedOffset: number | "OVERDUE" | null = null;
    if (days < 0) {
      matchedOffset = "OVERDUE";
    } else {
      const nextThreshold = offsets.filter((o) => days <= o).sort((a, b) => a - b)[0];
      if (nextThreshold !== undefined) matchedOffset = nextThreshold;
    }

    if (matchedOffset === null) continue;

    const pref = pay.user.reminderPreferences[0];
    const channels: string[] = [];
    if (!pref || pref.inAppEnabled) channels.push("IN_APP");
    if (pref?.emailEnabled) channels.push("EMAIL");
    if (pref?.pushEnabled) channels.push("PUSH");
    if (pref?.whatsappEnabled) channels.push("WHATSAPP");

    const dueIso = new Date(pay.nextPaymentDate).toISOString().slice(0, 10);
    const title =
      matchedOffset === "OVERDUE"
        ? `Payment Overdue: ${pay.name}`
        : pay.autoPayEnabled
          ? `Upcoming AutoPay Deduction: ${pay.name}`
          : `Payment Due in ${days}d: ${pay.name}`;

    const message = `${pay.name} (${pay.currency} ${pay.amount.toLocaleString("en-IN")}) is scheduled for ${dueIso} via ${pay.paymentMethod}.${
      pay.autoPayEnabled
        ? " AutoPay tracking is enabled — verify sufficient balance."
        : " Manual payment confirmation required."
    }`;

    for (const channel of channels) {
      const triggerKey = `pay:${pay.id}:due:${dueIso}:threshold:${matchedOffset}:ch:${channel}`;
      const created = await createAndDeliverNotification({
        workspaceId: pay.workspaceId,
        userId: pay.userId,
        userEmail: pay.user.email,
        whatsappConsent: Boolean(pay.user.profile?.whatsappConsent),
        phone: pay.user.profile?.phone,
        paymentId: pay.id,
        channel,
        title,
        message,
        triggerKey,
      });
      if (created) createdCount += 1;
    }
  }

  // 3. Retry failed deliveries with exponential backoff
  const retries = await prisma.notification.findMany({
    where: {
      deliveryStatus: "FAILED",
      attempts: { lt: 3 },
      nextRetryAt: { lte: new Date() },
      ...(userIdFilter ? { userId: userIdFilter } : {}),
    },
    include: {
      user: { include: { profile: true } },
    },
    take: 25,
  });

  for (const notif of retries) {
    const res = await dispatchToChannel({
      channel: notif.channel,
      userEmail: notif.user.email,
      whatsappConsent: Boolean(notif.user.profile?.whatsappConsent),
      phone: notif.user.profile?.phone,
      title: notif.title,
      message: notif.message,
    });
    const nextAttempt = notif.attempts + 1;
    await prisma.notification.update({
      where: { id: notif.id },
      data: {
        deliveryStatus: res.deliveryStatus,
        errorMessage: res.errorMessage ?? null,
        attempts: nextAttempt,
        sentAt: res.deliveryStatus === "DELIVERED" ? new Date() : null,
        nextRetryAt:
          res.deliveryStatus === "FAILED" && nextAttempt < notif.maxAttempts
            ? new Date(Date.now() + nextAttempt * 10 * 60_000)
            : null,
      },
    });
    retriedCount += 1;
  }

  const ranAt = new Date().toISOString();
  globalForScheduler.expireAlertLastRunAt = ranAt;

  return {
    createdCount,
    retriedCount,
    checkedDocuments: documents.length,
    checkedPayments: payments.length,
    ranAt,
  };
}

export function ensureBackgroundScheduler() {
  if (process.env.ENABLE_BACKGROUND_SCHEDULER === "false") return;
  if (globalForScheduler.expireAlertSchedulerStarted) return;
  globalForScheduler.expireAlertSchedulerStarted = true;

  const intervalMs = Math.max(30_000, Number(process.env.SCHEDULER_INTERVAL_MS || 60_000));
  setTimeout(() => {
    runNotificationSweep().catch((err) => console.error("[NotificationSweep init]", err));
  }, 4000);

  const timer = setInterval(() => {
    runNotificationSweep().catch((err) => console.error("[NotificationSweep interval]", err));
  }, intervalMs);

  if (typeof timer.unref === "function") {
    timer.unref();
  }
}

export function getSchedulerStatus() {
  return {
    enabled: process.env.ENABLE_BACKGROUND_SCHEDULER !== "false",
    started: Boolean(globalForScheduler.expireAlertSchedulerStarted),
    lastRunAt: globalForScheduler.expireAlertLastRunAt || null,
    intervalMs: Math.max(30_000, Number(process.env.SCHEDULER_INTERVAL_MS || 60_000)),
  };
}
