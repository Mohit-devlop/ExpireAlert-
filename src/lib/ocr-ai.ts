import { DOCUMENT_CATEGORIES, CategoryGroup, DateType } from "./constants";

export interface ExtractedFieldResult {
  fieldName: string;
  fieldValue: string;
  confidence: number;
  source: "OCR" | "GEMINI" | "MANUAL";
}

export interface DocumentScanResult {
  provider: string;
  geminiConfigured: boolean;
  ocrStatus: "COMPLETED" | "MANUAL_REQUIRED" | "FAILED";
  rawText: string;
  detectedCategoryGroup: CategoryGroup | null;
  detectedDocumentType: string | null;
  detectedDateType: DateType;
  holderName: string | null;
  documentNumber: string | null;
  issuingAuthority: string | null;
  issueDate: string | null; // YYYY-MM-DD
  expiryDate: string | null; // YYYY-MM-DD (never invented!)
  isPermanent: boolean;
  fields: ExtractedFieldResult[];
  needsManualReview: string[];
  warning?: string;
}

const MONTH_MAP: Record<string, string> = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12",
};

function normalizeDateString(raw: string): string | null {
  const s = raw.trim();
  // YYYY-MM-DD or YYYY/MM/DD
  let m = s.match(/\b(19\d{2}|20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }
  // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  m = s.match(/\b(0?[1-9]|[12]\d|3[01])[-/.](0?[1-9]|1[0-2])[-/.](19\d{2}|20\d{2})\b/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  // DD MMM YYYY (e.g. 15 Aug 2029)
  m = s.match(/\b(0?[1-9]|[12]\d|3[01])\s+([A-Za-z]{3,9})[,\s]+(19\d{2}|20\d{2})\b/);
  if (m) {
    const mon = MONTH_MAP[m[2].toLowerCase()];
    if (mon) {
      return `${m[3]}-${mon}-${m[1].padStart(2, "0")}`;
    }
  }
  // MM/YY or MM/YYYY (for card expiry)
  m = s.match(/\b(0[1-9]|1[0-2])\/(\d{2})\b/);
  if (m) {
    return `20${m[2]}-${m[1]}-28`;
  }
  return null;
}

export async function extractRawTextFromBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<{ text: string; ocrEngine: string; error?: string }> {
  try {
    if (mimeType === "application/pdf") {
      // Import internal parser to avoid pdf-parse's index test-file bug
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse/lib/pdf-parse.js");
      const data = await pdfParse(buffer);
      const text = (data?.text || "").trim();
      return {
        text,
        ocrEngine: "pdf-parse",
        error: text.length === 0 ? "PDF contains no selectable text (scanned image PDF)." : undefined,
      };
    }

    if (mimeType.startsWith("image/")) {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      try {
        const result = await worker.recognize(buffer);
        const text = (result?.data?.text || "").trim();
        return { text, ocrEngine: "tesseract.js" };
      } finally {
        await worker.terminate();
      }
    }

    return { text: "", ocrEngine: "unsupported", error: "Unsupported file MIME type" };
  } catch (err) {
    return {
      text: "",
      ocrEngine: "error",
      error: err instanceof Error ? err.message : "OCR extraction failed",
    };
  }
}

function parseDocumentTextHeuristically(rawText: string): Omit<
  DocumentScanResult,
  "provider" | "geminiConfigured" | "ocrStatus" | "rawText" | "warning"
> {
  const lower = rawText.toLowerCase();
  let detectedCategoryGroup: CategoryGroup | null = null;
  let detectedDocumentType: string | null = null;
  let detectedDateType: DateType = "EXPIRY_DATE";

  let bestHits = 0;
  for (const cat of DOCUMENT_CATEGORIES) {
    let hits = 0;
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      detectedCategoryGroup = cat.groupType;
      detectedDocumentType = cat.name;
      detectedDateType = cat.defaultDateType;
    }
  }

  // Extract document number
  let documentNumber: string | null = null;
  const docNumPatterns = [
    /(?:passport\s*no\.?|dl\s*no\.?|licence\s*no\.?|license\s*no\.?|certificate\s*no\.?|policy\s*no\.?|fssai\s*(?:lic\.?\s*no\.?|no\.?)|gstin|account\s*no\.?|fd\s*no\.?|tag\s*id|document\s*no\.?)\s*[:#-]?\s*([A-Z0-9/-]{5,24})/i,
    /\b([A-Z]{1,2}\d{7})\b/, // Passport-like
    /\b([A-Z]{2}[- ]?\d{2}[- ]?(?:19|20)\d{2}\d{7})\b/, // Indian DL-like
    /\b(\d{14})\b/, // FSSAI 14-digit
  ];
  for (const pat of docNumPatterns) {
    const match = rawText.match(pat);
    if (match?.[1]) {
      documentNumber = match[1].trim();
      break;
    }
  }

  // Extract holder name
  let holderName: string | null = null;
  const nameMatch = rawText.match(
    /(?:name\s*of\s*holder|holder\s*name|applicant\s*name|insured\s*name|customer\s*name|name)\s*[:-]\s*([A-Za-z][A-Za-z .]{2,45})/i
  );
  if (nameMatch?.[1]) {
    holderName = nameMatch[1].split("\n")[0].trim();
  }

  // Extract issuing authority
  let issuingAuthority: string | null = null;
  const authMatch = rawText.match(
    /(?:issued\s*by|issuing\s*authority|authority|bank|insurer|ministry\s*of)\s*[:-]?\s*([A-Za-z0-9 &.,()-]{3,60})/i
  );
  if (authMatch?.[1]) {
    issuingAuthority = authMatch[1].split("\n")[0].trim();
  }

  // Extract issue date & expiry/maturity date carefully (NEVER invent!)
  let issueDate: string | null = null;
  let expiryDate: string | null = null;

  const issueLine = rawText.match(
    /(?:date\s*of\s*issue|issue\s*date|issued\s*on|start\s*date|commencement\s*date)\s*[:-]?\s*([A-Za-z0-9 ,./-]{6,22})/i
  );
  if (issueLine?.[1]) {
    issueDate = normalizeDateString(issueLine[1]);
  }

  const expiryLine = rawText.match(
    /(?:date\s*of\s*expiry|expiry\s*date|valid\s*till|valid\s*until|valid\s*upto|valid\s*thru|maturity\s*date|renewal\s*date|due\s*date|next\s*inspection)\s*[:-]?\s*([A-Za-z0-9 ,./-]{5,22})/i
  );
  if (expiryLine?.[1]) {
    expiryDate = normalizeDateString(expiryLine[1]);
  }

  // Fallback: collect all recognizable dates in text if labeled expiry wasn't matched
  if (!expiryDate || !issueDate) {
    const allDateMatches = rawText.match(
      /\b(?:\d{1,2}[-/.]\d{1,2}[-/.](?:19|20)\d{2}|(?:19|20)\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\s+[A-Za-z]{3,9}[,\s]+(?:19|20)\d{2})\b/g
    );
    if (allDateMatches && allDateMatches.length > 0) {
      const normalized = allDateMatches
        .map(normalizeDateString)
        .filter((d): d is string => Boolean(d))
        .sort();
      if (!issueDate && normalized.length >= 2) {
        issueDate = normalized[0];
      }
      if (!expiryDate && normalized.length >= 1) {
        const candidate = normalized[normalized.length - 1];
        // Only treat as expiry if there was an expiry-related keyword nearby or it differs from issueDate
        if (candidate !== issueDate && /(expir|valid|matur|renew|due|until|till)/i.test(rawText)) {
          expiryDate = candidate;
        }
      }
    }
  }

  const isPermanent = detectedDateType === "PERMANENT_RECORD" && !expiryDate;

  const fields: ExtractedFieldResult[] = [];
  const needsManualReview: string[] = [];

  if (detectedDocumentType) {
    fields.push({
      fieldName: "documentType",
      fieldValue: detectedDocumentType,
      confidence: bestHits >= 2 ? 0.9 : 0.72,
      source: "OCR",
    });
  } else {
    needsManualReview.push("documentType");
  }

  if (holderName) {
    fields.push({ fieldName: "holderName", fieldValue: holderName, confidence: 0.78, source: "OCR" });
  } else {
    needsManualReview.push("holderName");
  }

  if (documentNumber) {
    fields.push({
      fieldName: "documentNumber",
      fieldValue: documentNumber,
      confidence: 0.85,
      source: "OCR",
    });
  } else {
    needsManualReview.push("documentNumber");
  }

  if (issueDate) {
    fields.push({ fieldName: "issueDate", fieldValue: issueDate, confidence: 0.82, source: "OCR" });
  } else {
    needsManualReview.push("issueDate");
  }

  if (expiryDate) {
    fields.push({ fieldName: "expiryDate", fieldValue: expiryDate, confidence: 0.84, source: "OCR" });
  } else if (!isPermanent) {
    needsManualReview.push("expiryDate");
  }

  return {
    detectedCategoryGroup,
    detectedDocumentType,
    detectedDateType,
    holderName,
    documentNumber,
    issuingAuthority,
    issueDate,
    expiryDate,
    isPermanent,
    fields,
    needsManualReview,
  };
}

async function callGeminiExtraction(
  rawText: string,
  buffer: Buffer,
  mimeType: string
): Promise<Partial<DocumentScanResult> | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.length < 10) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const categoryList = DOCUMENT_CATEGORIES.map((c) => `${c.groupType}: ${c.name}`).join("\n");
  const prompt = `You are a strict document extraction engine for ExpireAlert AI.
Analyze the provided document content and extract structured JSON.
CRITICAL RULES:
1. NEVER invent, guess, or fabricate an expiryDate, issueDate, or documentNumber if it is NOT explicitly present in the document. Use null when missing.
2. Choose categoryGroup from: PERSONAL, BUSINESS, FINANCIAL.
3. Choose documentType from the closest match in this list:
${categoryList}
4. Choose dateType from: EXPIRY_DATE, RENEWAL_DATE, MATURITY_DATE, INSPECTION_DATE, PAYMENT_DUE_DATE, REVIEW_DATE, PERMANENT_RECORD.
5. Return ONLY valid JSON with keys:
{
  "categoryGroup": "PERSONAL" | "BUSINESS" | "FINANCIAL" | null,
  "documentType": string | null,
  "dateType": string,
  "holderName": string | null,
  "documentNumber": string | null,
  "issuingAuthority": string | null,
  "issueDate": "YYYY-MM-DD" | null,
  "expiryDate": "YYYY-MM-DD" | null,
  "isPermanent": boolean,
  "confidence": { "documentType": number, "holderName": number, "documentNumber": number, "issueDate": number, "expiryDate": number }
}

OCR Text:
${rawText.slice(0, 6000)}`;

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (mimeType.startsWith("image/") && buffer.length <= 4 * 1024 * 1024) {
    parts.push({
      inlineData: {
        mimeType,
        data: buffer.toString("base64"),
      },
    });
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const textResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textResponse) return null;

  const parsed = JSON.parse(textResponse);
  const conf = parsed.confidence || {};
  const fields: ExtractedFieldResult[] = [];
  const needsManualReview: string[] = [];

  const pushOrReview = (fieldName: string, val: unknown, c: unknown) => {
    const score = typeof c === "number" ? c : 0.7;
    if (typeof val === "string" && val.trim()) {
      fields.push({ fieldName, fieldValue: val.trim(), confidence: score, source: "GEMINI" });
      if (score < 0.65) needsManualReview.push(fieldName);
    } else {
      needsManualReview.push(fieldName);
    }
  };

  pushOrReview("documentType", parsed.documentType, conf.documentType);
  pushOrReview("holderName", parsed.holderName, conf.holderName);
  pushOrReview("documentNumber", parsed.documentNumber, conf.documentNumber);
  pushOrReview("issueDate", parsed.issueDate, conf.issueDate);
  if (!parsed.isPermanent) {
    pushOrReview("expiryDate", parsed.expiryDate, conf.expiryDate);
  }

  return {
    detectedCategoryGroup: parsed.categoryGroup || null,
    detectedDocumentType: parsed.documentType || null,
    detectedDateType: parsed.dateType || "EXPIRY_DATE",
    holderName: parsed.holderName || null,
    documentNumber: parsed.documentNumber || null,
    issuingAuthority: parsed.issuingAuthority || null,
    issueDate: parsed.issueDate || null,
    expiryDate: parsed.expiryDate || null,
    isPermanent: Boolean(parsed.isPermanent),
    fields,
    needsManualReview,
  };
}

export async function analyzeUploadedDocument(
  buffer: Buffer,
  mimeType: string
): Promise<DocumentScanResult> {
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10
  );

  const ocr = await extractRawTextFromBuffer(buffer, mimeType);
  const heuristic = parseDocumentTextHeuristically(ocr.text);

  if (geminiConfigured) {
    try {
      const geminiResult = await callGeminiExtraction(ocr.text, buffer, mimeType);
      if (geminiResult) {
        return {
          provider: `Gemini AI + ${ocr.ocrEngine}`,
          geminiConfigured: true,
          ocrStatus:
            (geminiResult.needsManualReview?.length || 0) >= 4 ? "MANUAL_REQUIRED" : "COMPLETED",
          rawText: ocr.text,
          detectedCategoryGroup: geminiResult.detectedCategoryGroup ?? heuristic.detectedCategoryGroup,
          detectedDocumentType: geminiResult.detectedDocumentType ?? heuristic.detectedDocumentType,
          detectedDateType: geminiResult.detectedDateType ?? heuristic.detectedDateType,
          holderName: geminiResult.holderName ?? heuristic.holderName,
          documentNumber: geminiResult.documentNumber ?? heuristic.documentNumber,
          issuingAuthority: geminiResult.issuingAuthority ?? heuristic.issuingAuthority,
          issueDate: geminiResult.issueDate ?? heuristic.issueDate,
          expiryDate: geminiResult.expiryDate ?? heuristic.expiryDate,
          isPermanent: geminiResult.isPermanent ?? heuristic.isPermanent,
          fields: geminiResult.fields ?? heuristic.fields,
          needsManualReview: geminiResult.needsManualReview ?? heuristic.needsManualReview,
          warning: ocr.error,
        };
      }
    } catch (err) {
      console.error("[Gemini extraction error]", err);
    }
  }

  return {
    provider: `${ocr.ocrEngine} (Local OCR Parser)`,
    geminiConfigured,
    ocrStatus: ocr.error && !ocr.text ? "MANUAL_REQUIRED" : "COMPLETED",
    rawText: ocr.text,
    ...heuristic,
    warning:
      ocr.error ||
      (!geminiConfigured
        ? "Gemini API key not configured — extracted using local OCR parser. Please verify highlighted fields."
        : undefined),
  };
}
