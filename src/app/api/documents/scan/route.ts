import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { analyzeUploadedDocument } from "@/lib/ocr-ai";

const ALLOWED_MIMES = new Set(["application/pdf", "image/jpeg", "image/jpg", "image/png"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a PDF, JPG, JPEG, or PNG file." }, { status: 400 });
    }

    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported format. Only PDF, JPG, JPEG, and PNG are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10 MB limit." },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const result = await analyzeUploadedDocument(buffer, file.type);

    return NextResponse.json({
      fileName: file.name,
      fileMimeType: file.type,
      fileSize: file.size,
      scan: result,
    });
  } catch (err) {
    console.error("[Document scan error]", err);
    return NextResponse.json({ error: "Failed to scan document" }, { status: 500 });
  }
}
