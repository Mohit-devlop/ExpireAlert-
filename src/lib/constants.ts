export type CategoryGroup = "PERSONAL" | "BUSINESS" | "FINANCIAL";

export type DateType =
  | "EXPIRY_DATE"
  | "RENEWAL_DATE"
  | "MATURITY_DATE"
  | "INSPECTION_DATE"
  | "PAYMENT_DUE_DATE"
  | "REVIEW_DATE"
  | "PERMANENT_RECORD";

export const DATE_TYPE_LABELS: Record<DateType, string> = {
  EXPIRY_DATE: "Expiry Date",
  RENEWAL_DATE: "Renewal Date",
  MATURITY_DATE: "Maturity Date",
  INSPECTION_DATE: "Inspection Date",
  PAYMENT_DUE_DATE: "Payment Due Date",
  REVIEW_DATE: "Review Date",
  PERMANENT_RECORD: "Permanent Record (No Expiry)",
};

export interface DocumentCategoryDef {
  slug: string;
  name: string;
  groupType: CategoryGroup;
  defaultDateType: DateType;
  keywords: string[];
}

export const DOCUMENT_CATEGORIES: DocumentCategoryDef[] = [
  // Personal Documents (11)
  {
    slug: "income-certificate",
    name: "Income Certificate",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["income certificate", "annual income", "tehsildar", "mamlatdar", "revenue department"],
  },
  {
    slug: "visa-expiry",
    name: "Visa Expiry",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["visa", "entry permit", "immigration", "valid until", "visa no"],
  },
  {
    slug: "non-criminal-certificate",
    name: "Non-Criminal Certificate",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["non-criminal", "police clearance", "pcc", "character certificate", "no criminal"],
  },
  {
    slug: "driving-licence",
    name: "Driving Licence",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["driving licence", "driver license", "dl no", "parivahan", "rto", "transport", "nt", "lmv"],
  },
  {
    slug: "passport",
    name: "Passport",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["passport", "republic of india", "passport no", "nationality", "place of issue"],
  },
  {
    slug: "puc-certificate",
    name: "PUC Certificate",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["puc", "pollution under control", "emission", "vehicle no", "co2"],
  },
  {
    slug: "fastag",
    name: "FASTag",
    groupType: "PERSONAL",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["fastag", "nhai", "netc", "toll tag", "kyc"],
  },
  {
    slug: "student-pass-id",
    name: "Student Pass / Student ID",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["student id", "student pass", "university", "college", "enrollment", "academic year"],
  },
  {
    slug: "medical-certificate",
    name: "Medical Certificate",
    groupType: "PERSONAL",
    defaultDateType: "REVIEW_DATE",
    keywords: ["medical certificate", "fitness certificate", "doctor", "hospital", "clinic"],
  },
  {
    slug: "noc-certificate",
    name: "NOC Certificate",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["no objection certificate", "noc", "clearance"],
  },
  {
    slug: "other-government-certificates",
    name: "Other Government Certificates",
    groupType: "PERSONAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["certificate", "government", "domicile", "caste", "aadhaar", "pan"],
  },

  // Business Documents (7)
  {
    slug: "fssai-licence",
    name: "FSSAI Licence",
    groupType: "BUSINESS",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["fssai", "food safety", "foscos", "food licence", "fbo"],
  },
  {
    slug: "business-noc",
    name: "Business NOC",
    groupType: "BUSINESS",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["business noc", "municipal noc", "pollution board", "consent to operate"],
  },
  {
    slug: "shop-establishment-licence",
    name: "Shop and Establishment Licence",
    groupType: "BUSINESS",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["shop and establishment", "gumasta", "shops act", "labour department"],
  },
  {
    slug: "business-registration",
    name: "Business Registration",
    groupType: "BUSINESS",
    defaultDateType: "PERMANENT_RECORD",
    keywords: ["gst", "gstin", "udyam", "msme", "incorporation", "cin", "llp", "partnership"],
  },
  {
    slug: "fire-safety-certificate",
    name: "Fire Safety Certificate",
    groupType: "BUSINESS",
    defaultDateType: "INSPECTION_DATE",
    keywords: ["fire safety", "fire noc", "fire department", "fire extinguisher", "inspection"],
  },
  {
    slug: "business-insurance-documents",
    name: "Insurance Documents",
    groupType: "BUSINESS",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["commercial insurance", "fire insurance", "liability policy", "marine policy", "policy no"],
  },
  {
    slug: "other-business-compliance",
    name: "Other Business Compliance Documents",
    groupType: "BUSINESS",
    defaultDateType: "RENEWAL_DATE",
    keywords: ["trade licence", "factory licence", "compliance", "iso", "iec"],
  },

  // Financial Documents (7)
  {
    slug: "fd-maturity",
    name: "Fixed Deposit (FD) Maturity",
    groupType: "FINANCIAL",
    defaultDateType: "MATURITY_DATE",
    keywords: ["fixed deposit", "term deposit", "fd receipt", "maturity amount", "maturity date", "roi"],
  },
  {
    slug: "rd-maturity",
    name: "Recurring Deposit (RD) Maturity",
    groupType: "FINANCIAL",
    defaultDateType: "MATURITY_DATE",
    keywords: ["recurring deposit", "rd account", "installment", "maturity date"],
  },
  {
    slug: "debit-card-expiry",
    name: "ATM / Debit Card Expiry",
    groupType: "FINANCIAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["debit card", "atm card", "valid thru", "rupay", "visa debit", "mastercard"],
  },
  {
    slug: "credit-card-expiry",
    name: "Credit Card Expiry",
    groupType: "FINANCIAL",
    defaultDateType: "EXPIRY_DATE",
    keywords: ["credit card", "cardholder", "valid thru", "statement"],
  },
  {
    slug: "insurance-premium-due",
    name: "Insurance Premium Due Date",
    groupType: "FINANCIAL",
    defaultDateType: "PAYMENT_DUE_DATE",
    keywords: ["insurance", "premium", "lic", "health insurance", "motor insurance", "sum assured"],
  },
  {
    slug: "loan-emi-due",
    name: "Loan EMI Due Date",
    groupType: "FINANCIAL",
    defaultDateType: "PAYMENT_DUE_DATE",
    keywords: ["loan", "emi", "sanction", "repayment", "mortgage", "principal"],
  },
  {
    slug: "other-financial-commitments",
    name: "Other Financial Commitments",
    groupType: "FINANCIAL",
    defaultDateType: "PAYMENT_DUE_DATE",
    keywords: ["ppf", "nsc", "bond", "mutual fund", "demat", "sip", "nps"],
  },
];

export const DEFAULT_REMINDER_OFFSETS = [90, 60, 30, 15, 7, 3, 0];

export const PAYMENT_CATEGORIES = [
  { value: "SUBSCRIPTION", label: "Monthly Subscription" },
  { value: "OTT", label: "OTT Subscription" },
  { value: "INTERNET_MOBILE", label: "Internet & Mobile Bill" },
  { value: "ELECTRICITY", label: "Electricity Bill" },
  { value: "INSURANCE", label: "Insurance Premium" },
  { value: "LOAN_EMI", label: "Loan EMI" },
  { value: "CREDIT_CARD", label: "Credit Card Payment" },
  { value: "RENT", label: "Rent Payment" },
  { value: "MEMBERSHIP", label: "Membership Renewal" },
  { value: "FASTAG", label: "FASTag Recharge" },
  { value: "OTHER", label: "Other Recurring Payment" },
] as const;

export const PAYMENT_FREQUENCIES = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly" },
  { value: "HALF_YEARLY", label: "Half-yearly" },
  { value: "YEARLY", label: "Yearly" },
  { value: "CUSTOM", label: "Custom Interval" },
] as const;

export type ExpiryStatus = "SAFE" | "UPCOMING" | "URGENT" | "EXPIRED" | "PERMANENT";

export function computeDaysRemaining(expiryDate: Date | string | null | undefined): number | null {
  if (!expiryDate) return null;
  const target = new Date(expiryDate);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(
  expiryDate: Date | string | null | undefined,
  isPermanent?: boolean
): { status: ExpiryStatus; label: string; daysRemaining: number | null; colorClass: string } {
  if (isPermanent || !expiryDate) {
    return {
      status: "PERMANENT",
      label: isPermanent ? "Permanent Record" : "No Expiry Date",
      daysRemaining: null,
      colorClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    };
  }
  const days = computeDaysRemaining(expiryDate);
  if (days === null) {
    return {
      status: "PERMANENT",
      label: "No Date Set",
      daysRemaining: null,
      colorClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    };
  }
  if (days < 0) {
    return {
      status: "EXPIRED",
      label: `Expired ${Math.abs(days)}d ago`,
      daysRemaining: days,
      colorClass: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60",
    };
  }
  if (days <= 15) {
    return {
      status: "URGENT",
      label: days === 0 ? "Expires Today" : `Urgent (${days}d left)`,
      daysRemaining: days,
      colorClass: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60",
    };
  }
  if (days <= 30) {
    return {
      status: "UPCOMING",
      label: `Upcoming (${days}d left)`,
      daysRemaining: days,
      colorClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    };
  }
  return {
    status: "SAFE",
    label: `Safe (${days}d left)`,
    daysRemaining: days,
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
  };
}

export interface RenewalGuidance {
  documentType: string;
  whyNeeded: string;
  officialUrl: string | null;
  sourceName: string;
  lastVerifiedDate: string;
  requiredDocuments: string[];
  checklist: string[];
}

// Curated, verified guidance — strictly avoids fabricating procedures, fees, or URLs.
export const VERIFIED_RENEWAL_GUIDANCE: Record<string, RenewalGuidance> = {
  "Driving Licence": {
    documentType: "Driving Licence",
    whyNeeded:
      "Driving with an expired licence can lead to traffic penalties and may invalidate motor insurance claims.",
    officialUrl: "https://parivahan.gov.in/",
    sourceName: "Ministry of Road Transport & Highways (Parivahan Sewa)",
    lastVerifiedDate: "2026-01-15",
    requiredDocuments: [
      "Existing Driving Licence",
      "Address & Identity Proof (as accepted on Parivahan)",
      "Form 1A Medical Certificate (if applicable by age/class)",
      "Recent passport-size photograph & signature scan",
    ],
    checklist: [
      "Verify licence number & date of birth on Parivahan Sarathi portal",
      "Check if Medical Certificate (Form 1A) is required for your age/vehicle class",
      "Upload required documents and photograph",
      "Pay official renewal fee on the government portal",
      "Book RTO slot if biometric/visit is required, or track e-DL dispatch",
    ],
  },
  Passport: {
    documentType: "Passport",
    whyNeeded:
      "Many countries require at least 6 months of passport validity for international travel and visa issuance.",
    officialUrl: "https://www.passportindia.gov.in/",
    sourceName: "Ministry of External Affairs — Passport Seva",
    lastVerifiedDate: "2026-01-15",
    requiredDocuments: [
      "Current/Old Original Passport",
      "Self-attested copy of first and last two pages",
      "Address proof (if address has changed)",
    ],
    checklist: [
      "Log in to Passport Seva Portal and select Re-issue of Passport",
      "Verify current personal details and address",
      "Schedule PSK / POPSK appointment and pay official fee",
      "Attend appointment with original passport and supporting proofs",
      "Complete police verification if triggered and track dispatch",
    ],
  },
  "PUC Certificate": {
    documentType: "PUC Certificate",
    whyNeeded:
      "Valid Pollution Under Control (PUC) certification is mandatory under motor vehicle regulations and checked during insurance/traffic inspections.",
    officialUrl: "https://puc.parivahan.gov.in/",
    sourceName: "Parivahan Vahan PUC Portal",
    lastVerifiedDate: "2026-01-15",
    requiredDocuments: [
      "Vehicle Registration Certificate (RC)",
      "Vehicle physically present at authorized emission testing centre",
    ],
    checklist: [
      "Locate an authorized emission testing centre",
      "Complete exhaust emission test for your vehicle",
      "Verify updated PUC record on Parivahan PUC portal",
      "Upload new PUC PDF/photo to ExpireAlert AI",
    ],
  },
  "FSSAI Licence": {
    documentType: "FSSAI Licence",
    whyNeeded:
      "Operating a food business with an expired FSSAI registration or licence can attract penalties or business suspension under food safety regulations.",
    officialUrl: "https://foscos.fssai.gov.in/",
    sourceName: "Food Safety and Standards Authority of India (FoSCoS)",
    lastVerifiedDate: "2026-01-15",
    requiredDocuments: [
      "Existing FSSAI Licence / Registration Number",
      "Signed declaration / annual return compliance records (as applicable)",
      "Updated premises or business KYC documents if modified",
    ],
    checklist: [
      "Log in to FoSCoS portal at least 30 days before expiry",
      "Confirm annual returns / food safety compliance filings are up to date",
      "Submit renewal application with required declarations",
      "Download renewed FSSAI certificate and update branch notice board",
    ],
  },
  "Fixed Deposit (FD) Maturity": {
    documentType: "Fixed Deposit (FD) Maturity",
    whyNeeded:
      "Reviewing FD maturity before the due date prevents unintended auto-renewal at lower rates or idle uninvested funds.",
    officialUrl: null,
    sourceName: "Issuing Bank / Financial Institution Terms",
    lastVerifiedDate: "2026-01-15",
    requiredDocuments: [
      "FD Advice / Deposit Receipt",
      "Bank NetBanking or Branch Maturity Instruction",
    ],
    checklist: [
      "Compare current bank FD interest rates against alternative options",
      "Decide between auto-renewal, partial withdrawal, or full payout",
      "Submit maturity instruction in bank portal or branch prior to maturity date",
      "Verify TDS / Form 15G/15H status if applicable",
    ],
  },
};

export function getRenewalGuidance(documentType: string): RenewalGuidance {
  if (VERIFIED_RENEWAL_GUIDANCE[documentType]) {
    return VERIFIED_RENEWAL_GUIDANCE[documentType];
  }
  return {
    documentType,
    whyNeeded:
      "Renewing or reviewing this record on time helps avoid service interruptions, late fees, or compliance gaps.",
    officialUrl: null,
    sourceName: "No verified official procedure cached — verify directly with issuing authority",
    lastVerifiedDate: "Not cached",
    requiredDocuments: [
      "Existing document copy / reference number",
      "Identity & address proof (verify exact list with issuing authority)",
    ],
    checklist: [
      "Review your current document details and issuing authority contact",
      "Check official authority portal or customer service for current renewal requirements",
      "Gather required supporting documents",
      "Submit renewal / payment before deadline and upload updated copy",
    ],
  };
}
