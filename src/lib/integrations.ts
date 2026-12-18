export interface IntegrationStatus {
  gemini: {
    configured: boolean;
    model: string;
    label: string;
  };
  ocr: {
    localEnabled: boolean;
    textractConfigured: boolean;
    label: string;
  };
  storage: {
    provider: "AWS_S3" | "LOCAL_ENCRYPTED";
    s3Configured: boolean;
    encryptionEnabled: boolean;
    label: string;
  };
  email: {
    configured: boolean;
    label: string;
  };
  push: {
    configured: boolean;
    label: string;
  };
  whatsapp: {
    configured: boolean;
    label: string;
  };
}

export function getIntegrationStatus(): IntegrationStatus {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
  const textractConfigured = Boolean(
    process.env.USE_TEXTRACT === "true" &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_REGION
  );
  const s3Configured = Boolean(
    process.env.AWS_S3_BUCKET &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_REGION
  );
  const emailConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  const pushConfigured = Boolean(
    process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY
  );
  const whatsappConfigured = Boolean(
    process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );

  return {
    gemini: {
      configured: geminiConfigured,
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      label: geminiConfigured ? "Gemini AI Connected" : "Not Configured (Using Local OCR Parser)",
    },
    ocr: {
      localEnabled: true,
      textractConfigured,
      label: textractConfigured
        ? "AWS Textract + Local Tesseract"
        : "Local Tesseract.js & PDF Parser Active",
    },
    storage: {
      provider: s3Configured ? "AWS_S3" : "LOCAL_ENCRYPTED",
      s3Configured,
      encryptionEnabled: true,
      label: s3Configured
        ? "Private AWS S3 Bucket (Encrypted)"
        : "Private Encrypted Local Vault (AES-256-GCM)",
    },
    email: {
      configured: emailConfigured,
      label: emailConfigured ? "SMTP Email Configured" : "Not Configured (Set SMTP_* in .env)",
    },
    push: {
      configured: pushConfigured,
      label: pushConfigured ? "Firebase Cloud Messaging Configured" : "Not Configured (Set FIREBASE_* in .env)",
    },
    whatsapp: {
      configured: whatsappConfigured,
      label: whatsappConfigured ? "WhatsApp Business API Configured" : "Not Configured (Set WHATSAPP_* in .env)",
    },
  };
}
