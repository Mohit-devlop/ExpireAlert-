import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { computeDaysRemaining, getExpiryStatus } from "@/lib/constants";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  language: z.enum(["en", "hi", "gu"]).default("en"),
});

function formatDateShort(d: Date | string | null): string {
  if (!d) return "N/A";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const { message, language } = parsed.data;
  const workspaceIds = ctx.workspaces.map((w) => w.id);

  const [documents, payments, renewalTasks, familyMembers] = await Promise.all([
    prisma.document.findMany({
      where: { workspaceId: { in: workspaceIds }, deletedAt: null },
      include: {
        workspace: { select: { name: true, type: true } },
        familyMember: { select: { fullName: true, relationship: true } },
        employee: { select: { fullName: true, branch: true } },
      },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.recurringPayment.findMany({
      where: { workspaceId: { in: workspaceIds }, status: "ACTIVE" },
      include: { workspace: { select: { name: true, type: true } } },
      orderBy: { nextPaymentDate: "asc" },
    }),
    prisma.renewalTask.findMany({
      where: { document: { workspaceId: { in: workspaceIds }, deletedAt: null } },
      include: { document: { select: { title: true, documentType: true, expiryDate: true } } },
    }),
    prisma.familyMember.findMany({
      where: { workspaceId: { in: workspaceIds } },
      include: { documents: { where: { deletedAt: null } } },
    }),
  ]);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groundedContext = {
    user: ctx.user.fullName,
    authorizedWorkspaces: ctx.workspaces.map((w) => `${w.name} (${w.type})`),
    documents: documents.map((d) => ({
      title: d.title,
      type: d.documentType,
      category: d.categoryGroup,
      workspace: d.workspace.name,
      workspaceType: d.workspace.type,
      holderName: d.holderName,
      familyMember: d.familyMember?.fullName || null,
      branch: d.branch || null,
      dateType: d.dateType,
      expiryDate: d.expiryDate ? d.expiryDate.toISOString().slice(0, 10) : null,
      isPermanent: d.isPermanent,
      daysRemaining: computeDaysRemaining(d.expiryDate),
      amount: d.amount,
    })),
    recurringPayments: payments.map((p) => ({
      name: p.name,
      category: p.category,
      amount: p.amount,
      currency: p.currency,
      nextPaymentDate: p.nextPaymentDate.toISOString().slice(0, 10),
      daysUntilDue: computeDaysRemaining(p.nextPaymentDate),
      autoPayEnabled: p.autoPayEnabled,
      workspace: p.workspace.name,
    })),
    pendingRenewals: renewalTasks
      .filter((t) => t.status !== "COMPLETED")
      .map((t) => ({
        title: t.title,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : null,
      })),
  };

  if (geminiKey && geminiKey.length > 10) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const langName = language === "hi" ? "Hindi" : language === "gu" ? "Gujarati" : "English";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are ExpireAlert Assistant. Answer the user's question in ${langName}.
STRICT GROUNDING RULE: Use ONLY the JSON records below belonging to the logged-in user. Do NOT invent documents, dates, amounts, or links. If a record is not present, clearly state that.

User Records JSON:
${JSON.stringify(groundedContext)}

User Question: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return NextResponse.json({
            reply,
            mode: "GEMINI_GROUNDED",
            language,
          });
        }
      }
    } catch (err) {
      console.error("[Assistant Gemini error]", err);
    }
  }

  // Deterministic Grounded Query Engine (English / Hindi / Gujarati)
  const q = message.toLowerCase();
  const expiredDocs = documents.filter((d) => getExpiryStatus(d.expiryDate, d.isPermanent).status === "EXPIRED");
  const nextMonthDocs = documents.filter((d) => {
    const days = computeDaysRemaining(d.expiryDate);
    return days !== null && days >= 0 && days <= 45;
  });
  const weekPayments = payments.filter((p) => {
    const days = computeDaysRemaining(p.nextPaymentDate);
    return days !== null && days <= 7;
  });
  const fdDocs = documents.filter(
    (d) => d.documentType.includes("FD") || d.documentType.includes("RD")
  );
  const businessDocs = documents.filter(
    (d) =>
      d.categoryGroup === "BUSINESS" &&
      !d.isPermanent &&
      (computeDaysRemaining(d.expiryDate) ?? 999) <= 45
  );
  const passportDocs = documents.filter((d) => d.documentType.toLowerCase().includes("passport"));

  let replyEn = "";
  let replyHi = "";
  let replyGu = "";

  if (q.includes("passport") || q.includes("પાસપોર્ટ") || q.includes("पासपोर्ट")) {
    if (passportDocs.length === 0) {
      replyEn = "No passport records were found in your authorized workspaces.";
      replyHi = "आपके अधिकृत कार्यस्थानों में कोई पासपोर्ट रिकॉर्ड नहीं मिला।";
      replyGu = "તમારા અધિકૃત વર્કસ્પેસમાં કોઈ પાસપોર્ટ રેકોર્ડ મળ્યો નથી.";
    } else {
      const list = passportDocs
        .map((d) => `• ${d.title} (${d.holderName}): ${formatDateShort(d.expiryDate)} [${getExpiryStatus(d.expiryDate, d.isPermanent).label}]`)
        .join("\n");
      replyEn = `Here are your Passport records:\n${list}`;
      replyHi = `आपके पासपोर्ट रिकॉर्ड इस प्रकार हैं:\n${list}`;
      replyGu = `તમારા પાસપોર્ટ રેકોર્ડ અહીં છે:\n${list}`;
    }
  } else if (q.includes("already expired") || q.includes("expired") || q.includes("સમાપ્ત") || q.includes("समाप्त")) {
    if (expiredDocs.length === 0) {
      replyEn = "Great news — you currently have 0 expired documents across your authorized workspaces.";
      replyHi = "अच्छी खबर — आपके पास वर्तमान में कोई समाप्त दस्तावेज़ नहीं है।";
      replyGu = "સારા સમાચાર — હાલમાં તમારા કોઈપણ દસ્તાવેજની મુદત પૂરી થઈ નથી.";
    } else {
      const list = expiredDocs
        .map((d) => `• ${d.title} (${d.documentType}) — expired on ${formatDateShort(d.expiryDate)}`)
        .join("\n");
      replyEn = `Expired documents requiring immediate renewal (${expiredDocs.length}):\n${list}`;
      replyHi = `तुरंत नवीनीकरण के लिए समाप्त दस्तावेज़ (${expiredDocs.length}):\n${list}`;
      replyGu = `તાત્કાલિક રિન્યુઅલ જરૂરી હોય તેવા સમાપ્ત દસ્તાવેજો (${expiredDocs.length}):\n${list}`;
    }
  } else if (q.includes("payment") || q.includes("due this week") || q.includes("autopay") || q.includes("ચુકવણી") || q.includes("भुगतान")) {
    if (weekPayments.length === 0) {
      replyEn = "No recurring payments are due within the next 7 days.";
      replyHi = "अगले 7 दिनों में कोई आवर्ती भुगतान देय नहीं है।";
      replyGu = "આગામી 7 દિવસમાં કોઈ રિકરિંગ ચુકવણી બાકી નથી.";
    } else {
      const list = weekPayments
        .map(
          (p) =>
            `• ${p.name}: ${p.currency} ${p.amount.toLocaleString("en-IN")} on ${formatDateShort(p.nextPaymentDate)} (${p.autoPayEnabled ? "AutoPay" : "Manual"})`
        )
        .join("\n");
      replyEn = `Payments due within 7 days (${weekPayments.length}):\n${list}`;
      replyHi = `अगले 7 दिनों में देय भुगतान (${weekPayments.length}):\n${list}`;
      replyGu = `આગામી 7 દિવસમાં બાકી ચુકવણીઓ (${weekPayments.length}):\n${list}`;
    }
  } else if (q.includes("fd") || q.includes("maturity") || q.includes("rd") || q.includes("મેચ્યોરિટી")) {
    if (fdDocs.length === 0) {
      replyEn = "No FD or RD maturity records found.";
      replyHi = "कोई FD या RD परिपक्वता रिकॉर्ड नहीं मिला।";
      replyGu = "કોઈ FD અથવા RD મેચ્યોરિટી રેકોર્ડ મળ્યો નથી.";
    } else {
      const list = fdDocs
        .map(
          (d) =>
            `• ${d.title}: Maturity ${formatDateShort(d.expiryDate)}${d.amount ? ` (INR ${d.amount.toLocaleString("en-IN")})` : ""}`
        )
        .join("\n");
      replyEn = `Your FD/RD maturities:\n${list}`;
      replyHi = `आपकी FD/RD परिपक्वता तिथियां:\n${list}`;
      replyGu = `તમારી FD/RD મેચ્યોરિટી વિગતો:\n${list}`;
    }
  } else if (q.includes("family") || q.includes("પરિવાર") || q.includes("परिवार")) {
    const expiringMembers = familyMembers
      .map((m) => ({
        name: m.fullName,
        rel: m.relationship,
        docs: m.documents.filter((d) => {
          const days = computeDaysRemaining(d.expiryDate);
          return days !== null && days <= 60;
        }),
      }))
      .filter((m) => m.docs.length > 0);
    if (expiringMembers.length === 0) {
      replyEn = "No family members have documents expiring within the next 60 days.";
      replyHi = "अगले 60 दिनों में किसी भी परिवार के सदस्य का दस्तावेज़ समाप्त नहीं हो रहा है।";
      replyGu = "આગામી 60 દિવસમાં કોઈ પણ પરિવારના સભ્યનો દસ્તાવેજ પૂર્ણ થતો નથી.";
    } else {
      const list = expiringMembers
        .map((m) => `• ${m.name} (${m.rel}): ${m.docs.map((d) => `${d.title} (${formatDateShort(d.expiryDate)})`).join(", ")}`)
        .join("\n");
      replyEn = `Family members with expiring documents:\n${list}`;
      replyHi = `परिवार के सदस्यों के समाप्त होने वाले दस्तावेज़:\n${list}`;
      replyGu = `પરિવારના સભ્યોના પૂર્ણ થતા દસ્તાવેજો:\n${list}`;
    }
  } else if (q.includes("business") || q.includes("licence") || q.includes("license") || q.includes("બિઝનેસ") || q.includes("व्यापार")) {
    const list = businessDocs
      .map((d) => `• ${d.title} (${d.branch || "HQ"}): ${formatDateShort(d.expiryDate)} [${getExpiryStatus(d.expiryDate, d.isPermanent).label}]`)
      .join("\n");
    replyEn =
      businessDocs.length === 0
        ? "No business licences require renewal in the next 45 days."
        : `${businessDocs.length} business compliance document(s) need attention:\n${list}`;
    replyHi =
      businessDocs.length === 0
        ? "अगले 45 दिनों में किसी व्यावसायिक लाइसेंस के नवीनीकरण की आवश्यकता नहीं है।"
        : `${businessDocs.length} व्यावसायिक लाइसेंस/दस्तावेज़ को ध्यान देने की आवश्यकता है:\n${list}`;
    replyGu =
      businessDocs.length === 0
        ? "આગામી 45 દિવસમાં કોઈ બિઝનેસ લાયસન્સ રિન્યુઅલ જરૂરી નથી."
        : `${businessDocs.length} બિઝનેસ લાયસન્સ/દસ્તાવેજો પર ધ્યાન આપવું જરૂરી છે:\n${list}`;
  } else {
    // Default priority overview (next month / what to complete first)
    const urgentDocs = documents
      .filter((d) => !d.isPermanent && d.expiryDate && (computeDaysRemaining(d.expiryDate) ?? 999) <= 35)
      .slice(0, 6);
    const list =
      urgentDocs.length > 0
        ? urgentDocs
            .map(
              (d) =>
                `• ${d.title} (${d.documentType}) — ${formatDateShort(d.expiryDate)} [${getExpiryStatus(d.expiryDate, d.isPermanent).label}]`
            )
            .join("\n")
        : "No documents expiring in the next 35 days.";

    replyEn = `Based on your ${documents.length} authorized document(s) and ${payments.length} active payment(s), here are your top priorities:\n${list}${
      weekPayments.length > 0
        ? `\n\nUpcoming payments this week: ${weekPayments.map((p) => `${p.name} (INR ${p.amount.toLocaleString("en-IN")})`).join(", ")}`
        : ""
    }`;
    replyHi = `आपके ${documents.length} दस्तावेज़ों और ${payments.length} सक्रिय भुगतानों के आधार पर प्रमुख प्राथमिकताएं:\n${list}`;
    replyGu = `તમારા ${documents.length} દસ્તાવેજો અને ${payments.length} સક્રિય ચુકવણીઓના આધારે મુખ્ય પ્રાથમિકતાઓ:\n${list}`;
  }

  const reply = language === "hi" ? replyHi : language === "gu" ? replyGu : replyEn;

  return NextResponse.json({
    reply,
    mode: "LOCAL_GROUNDED_QUERY",
    language,
    geminiConfigured: false,
    statsSnapshot: {
      totalDocuments: documents.length,
      expired: expiredDocs.length,
      next45Days: nextMonthDocs.length,
      paymentsDueThisWeek: weekPayments.length,
    },
  });
}
