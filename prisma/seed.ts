import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";
import { DOCUMENT_CATEGORIES, getRenewalGuidance } from "../src/lib/constants";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function addDays(days: number): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function main() {
  // 1. Seed all 25 Document Categories
  for (const cat of DOCUMENT_CATEGORIES) {
    await prisma.documentCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        groupType: cat.groupType,
        hasDefaultExpiry: cat.defaultDateType !== "PERMANENT_RECORD",
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        groupType: cat.groupType,
        hasDefaultExpiry: cat.defaultDateType !== "PERMANENT_RECORD",
      },
    });
  }

  // 2. Seed Demo User (if not already present)
  const demoEmail = "demo@expirealert.ai";
  const existingUser = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (existingUser) {
    console.log("Demo user already exists; categories synced.");
    return;
  }

  const user = await prisma.user.create({
    data: {
      email: demoEmail,
      passwordHash: hashPassword("Demo@2026!"),
      role: "USER",
      profile: {
        create: {
          fullName: "Aarav Patel",
          phone: "+91 98765 43210",
          preferredLanguage: "en",
          timezone: "Asia/Kolkata",
          emailConsent: true,
        },
      },
      reminderPreferences: {
        create: {
          inAppEnabled: true,
          emailEnabled: true,
          pushEnabled: false,
          whatsappEnabled: false,
          defaultDaysBefore: "90,60,30,15,7,3,0",
          paymentDaysBefore: "7,3,1,0",
        },
      },
    },
  });

  // 3. Create Personal, Family, and Business Workspaces
  const personalWs = await prisma.workspace.create({
    data: {
      name: "Personal Vault",
      type: "PERSONAL",
      description: "Personal IDs, travel documents, and investments",
      ownerId: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
  });

  const familyWs = await prisma.workspace.create({
    data: {
      name: "Patel Family Vault",
      type: "FAMILY",
      description: "Shared family passports, licences, and insurance renewals",
      ownerId: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
  });

  const businessWs = await prisma.workspace.create({
    data: {
      name: "Apex Foods Pvt Ltd",
      type: "BUSINESS",
      description: "Branch licences, FSSAI, fire safety, and employee compliance",
      ownerId: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
  });

  // 4. Family Members & Employees
  const fmSpouse = await prisma.familyMember.create({
    data: {
      workspaceId: familyWs.id,
      fullName: "Meera Patel",
      relationship: "Spouse",
      email: "meera@example.com",
      phone: "+91 98765 43211",
    },
  });

  const fmParent = await prisma.familyMember.create({
    data: {
      workspaceId: familyWs.id,
      fullName: "Ramesh Patel",
      relationship: "Parent",
      phone: "+91 98765 43212",
    },
  });

  const emp1 = await prisma.employee.create({
    data: {
      workspaceId: businessWs.id,
      fullName: "Neha Desai",
      employeeCode: "EMP-101",
      department: "Compliance & QA",
      branch: "Ahmedabad HQ",
      designation: "Quality Compliance Lead",
      email: "neha@apexfoods.example",
    },
  });

  const emp2 = await prisma.employee.create({
    data: {
      workspaceId: businessWs.id,
      fullName: "Vikram Shah",
      employeeCode: "EMP-102",
      department: "Operations",
      branch: "Surat Branch",
      designation: "Branch Manager",
      email: "vikram@apexfoods.example",
    },
  });

  // 5. Seed Documents across Personal, Family, Business
  const categories = await prisma.documentCategory.findMany();
  const catByName = new Map(categories.map((c) => [c.name, c.id]));

  const seedDocs = [
    {
      workspaceId: personalWs.id,
      categoryGroup: "PERSONAL",
      documentType: "Driving Licence",
      title: "Gujarat Driving Licence (LMV)",
      holderName: "Aarav Patel",
      documentNumber: "GJ01 20160045821",
      issuingAuthority: "RTO Ahmedabad",
      issueDate: addDays(-3620),
      dateType: "EXPIRY_DATE",
      expiryDate: addDays(12),
      isPermanent: false,
    },
    {
      workspaceId: personalWs.id,
      categoryGroup: "PERSONAL",
      documentType: "Passport",
      title: "Indian Passport",
      holderName: "Aarav Patel",
      documentNumber: "Z4829104",
      issuingAuthority: "RPO Ahmedabad",
      issueDate: addDays(-3200),
      dateType: "EXPIRY_DATE",
      expiryDate: addDays(25),
      isPermanent: false,
    },
    {
      workspaceId: personalWs.id,
      categoryGroup: "PERSONAL",
      documentType: "PUC Certificate",
      title: "Honda City PUC Certificate",
      holderName: "Aarav Patel",
      documentNumber: "GJ01PUC982144",
      issuingAuthority: "Parivahan Authorized Centre",
      issueDate: addDays(-185),
      dateType: "EXPIRY_DATE",
      expiryDate: addDays(-5),
      isPermanent: false,
    },
    {
      workspaceId: personalWs.id,
      categoryGroup: "FINANCIAL",
      documentType: "Fixed Deposit (FD) Maturity",
      title: "HDFC Bank Tax Saver FD",
      holderName: "Aarav Patel",
      documentNumber: "FD-5010048291",
      issuingAuthority: "HDFC Bank",
      issueDate: addDays(-345),
      dateType: "MATURITY_DATE",
      expiryDate: addDays(19),
      isPermanent: false,
      amount: 250000,
    },
    {
      workspaceId: personalWs.id,
      categoryGroup: "FINANCIAL",
      documentType: "Credit Card Expiry",
      title: "HDFC Millennia Card",
      holderName: "Aarav Patel",
      documentNumber: "XXXX-4821",
      issuingAuthority: "HDFC Bank",
      issueDate: addDays(-900),
      dateType: "EXPIRY_DATE",
      expiryDate: addDays(140),
      isPermanent: false,
    },
    {
      workspaceId: familyWs.id,
      categoryGroup: "PERSONAL",
      documentType: "Passport",
      title: "Meera Patel Passport",
      holderName: "Meera Patel",
      documentNumber: "W7712093",
      issuingAuthority: "RPO Ahmedabad",
      issueDate: addDays(-2100),
      dateType: "EXPIRY_DATE",
      expiryDate: addDays(48),
      isPermanent: false,
      familyMemberId: fmSpouse.id,
    },
    {
      workspaceId: familyWs.id,
      categoryGroup: "FINANCIAL",
      documentType: "Insurance Premium Due Date",
      title: "Family Floater Health Policy",
      holderName: "Ramesh Patel",
      documentNumber: "POL-99281744",
      issuingAuthority: "Star Health Insurance",
      issueDate: addDays(-355),
      dateType: "PAYMENT_DUE_DATE",
      expiryDate: addDays(10),
      isPermanent: false,
      amount: 24500,
      familyMemberId: fmParent.id,
    },
    {
      workspaceId: businessWs.id,
      categoryGroup: "BUSINESS",
      documentType: "FSSAI Licence",
      title: "FSSAI State Licence — Ahmedabad HQ",
      holderName: "Apex Foods Pvt Ltd",
      documentNumber: "10724026000412",
      issuingAuthority: "FSSAI FoSCoS",
      issueDate: addDays(-340),
      dateType: "RENEWAL_DATE",
      expiryDate: addDays(22),
      isPermanent: false,
      branch: "Ahmedabad HQ",
      employeeId: emp1.id,
    },
    {
      workspaceId: businessWs.id,
      categoryGroup: "BUSINESS",
      documentType: "Fire Safety Certificate",
      title: "Fire NOC — Surat Warehouse",
      holderName: "Apex Foods Pvt Ltd",
      documentNumber: "SMC-FIRE-2025-881",
      issuingAuthority: "Surat Municipal Fire Dept",
      issueDate: addDays(-358),
      dateType: "INSPECTION_DATE",
      expiryDate: addDays(7),
      isPermanent: false,
      branch: "Surat Branch",
      employeeId: emp2.id,
    },
    {
      workspaceId: businessWs.id,
      categoryGroup: "BUSINESS",
      documentType: "Business Registration",
      title: "Certificate of Incorporation & GSTIN",
      holderName: "Apex Foods Pvt Ltd",
      documentNumber: "24AABCA9912K1Z5",
      issuingAuthority: "MCA / GST Portal",
      issueDate: addDays(-1200),
      dateType: "PERMANENT_RECORD",
      expiryDate: null,
      isPermanent: true,
      branch: "Ahmedabad HQ",
      employeeId: emp1.id,
    },
  ];

  for (const d of seedDocs) {
    const createdDoc = await prisma.document.create({
      data: {
        workspaceId: d.workspaceId,
        userId: user.id,
        categoryId: catByName.get(d.documentType) ?? null,
        categoryGroup: d.categoryGroup,
        documentType: d.documentType,
        title: d.title,
        holderName: d.holderName,
        documentNumber: d.documentNumber,
        issuingAuthority: d.issuingAuthority,
        issueDate: d.issueDate,
        dateType: d.dateType,
        expiryDate: d.expiryDate,
        isPermanent: d.isPermanent,
        branch: d.branch ?? null,
        amount: d.amount ?? null,
        familyMemberId: d.familyMemberId ?? null,
        employeeId: d.employeeId ?? null,
        ocrStatus: "COMPLETED",
        ocrProvider: "Seeded Verified Record",
      },
    });

    if (d.expiryDate && !d.isPermanent) {
      await prisma.expiryEvent.create({
        data: {
          workspaceId: d.workspaceId,
          userId: user.id,
          documentId: createdDoc.id,
          title: `${d.title} (${d.documentType})`,
          eventType: d.documentType.includes("FD") ? "FD_MATURITY" : "DOCUMENT_EXPIRY",
          dateType: d.dateType,
          eventDate: d.expiryDate,
          status: d.expiryDate < new Date() ? "OVERDUE" : "UPCOMING",
        },
      });

      const guidance = getRenewalGuidance(d.documentType);
      await prisma.renewalTask.create({
        data: {
          documentId: createdDoc.id,
          assignedFamilyId: d.familyMemberId ?? null,
          assignedEmployeeId: d.employeeId ?? null,
          title: `Renew ${d.title}`,
          status: d.expiryDate < addDays(15) ? "IN_PROGRESS" : "NOT_STARTED",
          priority: d.expiryDate < addDays(15) ? "URGENT" : "MEDIUM",
          checklistJson: JSON.stringify(
            guidance.checklist.map((label, idx) => ({
              id: `step-${idx + 1}`,
              label,
              done: idx === 0 && d.expiryDate! < addDays(15),
            }))
          ),
          officialUrl: guidance.officialUrl,
          sourceName: guidance.sourceName,
          lastVerifiedDate: guidance.lastVerifiedDate,
          dueDate: d.expiryDate,
        },
      });
    }
  }

  // 6. Seed Recurring Payments & Payment History
  const paymentsData = [
    {
      workspaceId: personalWs.id,
      name: "JioFiber Broadband 300Mbps",
      category: "INTERNET_MOBILE",
      amount: 1179,
      frequency: "MONTHLY",
      nextPaymentDate: addDays(3),
      paymentMethod: "UPI Mandate",
      autoPayEnabled: true,
    },
    {
      workspaceId: personalWs.id,
      name: "Netflix Premium 4K",
      category: "OTT",
      amount: 649,
      frequency: "MONTHLY",
      nextPaymentDate: addDays(9),
      paymentMethod: "Card Tokenized Reference",
      autoPayEnabled: true,
    },
    {
      workspaceId: personalWs.id,
      name: "Home Loan EMI — SBI",
      category: "LOAN_EMI",
      amount: 34500,
      frequency: "MONTHLY",
      nextPaymentDate: addDays(5),
      paymentMethod: "Bank Auto-Debit (NACH)",
      autoPayEnabled: true,
    },
    {
      workspaceId: personalWs.id,
      name: "Torrent Power Electricity Bill",
      category: "ELECTRICITY",
      amount: 3820,
      frequency: "MONTHLY",
      nextPaymentDate: addDays(2),
      paymentMethod: "Manual UPI",
      autoPayEnabled: false,
    },
    {
      workspaceId: personalWs.id,
      name: "NHAI FASTag Recharge",
      category: "FASTAG",
      amount: 1000,
      frequency: "CUSTOM",
      customIntervalDays: 45,
      nextPaymentDate: addDays(14),
      paymentMethod: "UPI",
      autoPayEnabled: false,
    },
    {
      workspaceId: businessWs.id,
      name: "Ahmedabad Warehouse Rent",
      category: "RENT",
      amount: 55000,
      frequency: "MONTHLY",
      nextPaymentDate: addDays(6),
      paymentMethod: "NEFT / Bank Mandate",
      autoPayEnabled: false,
    },
  ];

  for (const p of paymentsData) {
    const payment = await prisma.recurringPayment.create({
      data: {
        workspaceId: p.workspaceId,
        userId: user.id,
        name: p.name,
        category: p.category,
        amount: p.amount,
        frequency: p.frequency,
        customIntervalDays: p.customIntervalDays ?? null,
        nextPaymentDate: p.nextPaymentDate,
        paymentMethod: p.paymentMethod,
        autoPayEnabled: p.autoPayEnabled,
      },
    });

    await prisma.paymentHistory.create({
      data: {
        recurringPaymentId: payment.id,
        amount: p.amount,
        paidDate: addDays(-28),
        dueDate: addDays(-28),
        paymentMethod: p.paymentMethod,
        status: "PAID",
        referenceNote: "Previous billing cycle settled",
        recordedBy: user.id,
      },
    });
  }

  console.log("Seeded ExpireAlert AI database successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
