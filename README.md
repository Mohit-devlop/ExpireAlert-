# ExpireAlert AI

**Tagline:** *"Never Miss an Expiry. Never Forget a Payment."*

An AI-powered Document Expiry, Renewal Assistant, and AutoPay Management SaaS platform for individuals, families, and businesses.

---

## Architecture & Implemented Modules

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Database:** Prisma ORM (SQLite `file:./dev.db` for zero-config local execution + full PostgreSQL DDL & RLS migration in `database/postgres_schema.sql` for Amazon RDS / Supabase)
- **Authentication & Security:**
  - `crypto.scryptSync` per-user salted password hashing
  - HTTP-only DB-backed revocable sessions (`sessions` table)
  - Account Recovery Codes + Password Reset Tokens (`password_reset_tokens`)
  - AES-256-GCM encrypted private file vault (`storage/private-docs/`, never publicly served)
  - HMAC-SHA256 5-minute time-limited signed file URLs (`/api/documents/[id]/file?token=...`)
  - Rate limiting on auth endpoints + immutable `audit_logs`
  - Workspace RBAC (`OWNER`, `ADMIN`, `MEMBER`)
- **AI Document Scanner & OCR:**
  - Supports `PDF`, `JPG`, `JPEG`, `PNG` (max 10 MB)
  - Uses local `tesseract.js` + `pdf-parse` OCR out-of-the-box, plus configurable server-side **Gemini API** (`GEMINI_API_KEY`) when provided
  - Never invents missing expiry dates; highlights low-confidence or missing fields for manual user verification
- **Smart Expiry Notification Engine:**
  - Real backend sweep job (`src/lib/notifications.ts` + `src/instrumentation.ts` scheduler + `POST /api/jobs/run-notifications`)
  - Default schedule: `90, 60, 30, 15, 7, 3, 0` days before expiry (customizable)
  - Channels: In-App (active), Email (`SMTP_*`), Push (`FIREBASE_*`), WhatsApp (`WHATSAPP_*` + explicit user consent)
  - Transparently reports `NOT_CONFIGURED` or `CONSENT_REQUIRED` when external credentials/consent are absent
- **AutoPay & Recurring Payment Manager:**
  - Tracks OTT, subscriptions, internet/mobile, electricity, insurance, loan EMIs, credit card reminders, rent, memberships, and FASTag
  - **Payment Safety:** Strictly blocks raw card numbers (13–19 digits), CVVs, UPI PINs, OTPs, and passwords; marks payments paid into `payment_history` and advances `nextPaymentDate`
- **Smart Renewal Assistant & Multilingual AI Chat:**
  - Curated renewal checklists with verified source & `lastVerifiedDate`
  - Grounded **ExpireAlert Assistant** supporting **English, Hindi (हिन्दी), and Gujarati (ગુજરાતી)**

---

## Local Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and adjust secrets if needed
cp .env.example .env

# 3. Push Prisma schema and seed categories + demo account
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 4. Run development server (or production build)
npm run dev
```

Open `http://localhost:3000`.
Demo account (optional, seeded): `demo@expirealert.ai` / `Demo@2026!` — or register a fresh account at `/register`.

---

## Production Deployment (PostgreSQL / AWS / Vercel)

1. Provision PostgreSQL (Amazon RDS or Supabase) and apply `database/postgres_schema.sql` (or switch `provider = "postgresql"` in `prisma/schema.prisma` and run `npx prisma migrate deploy`).
2. Configure strong 64-character random secrets for `SESSION_SECRET`, `STORAGE_ENCRYPTION_KEY`, and `SIGNED_URL_SECRET`.
3. Configure optional integrations on the server only:
   - `GEMINI_API_KEY` for AI extraction & multilingual Gemini chat
   - `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` for private S3 storage
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` for Email alerts
   - `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` for WhatsApp Business alerts
4. Trigger `/api/jobs/run-notifications` from AWS EventBridge / cron using header `x-cron-secret: <CRON_SECRET>` in serverless environments.
