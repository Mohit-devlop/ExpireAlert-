import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import {
  readEncryptedFile,
  verifySignedFileToken,
  writeAuditLog,
} from "@/lib/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Signed access token required" }, { status: 403 });
  }

  const verification = verifySignedFileToken(token, id);
  if (!verification.valid || verification.userId !== ctx.user.id) {
    return NextResponse.json(
      { error: verification.reason || "Invalid or expired file link" },
      { status: 403 }
    );
  }

  const doc = await prisma.document.findFirst({
    where: {
      id,
      workspaceId: { in: ctx.workspaces.map((w) => w.id) },
      deletedAt: null,
    },
  });

  if (!doc || !doc.storageKey || !doc.encryptionIv || !doc.encryptionTag) {
    return NextResponse.json({ error: "Encrypted document file not found" }, { status: 404 });
  }

  try {
    const buffer = await readEncryptedFile(doc.storageKey, doc.encryptionIv, doc.encryptionTag);

    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: doc.workspaceId,
      action: "DOC_FILE_ACCESSED",
      entityType: "DOCUMENT",
      entityId: doc.id,
      ...getRequestMeta(req),
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": doc.fileMimeType || "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(doc.fileName || "document")}"`,
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[Encrypted file read error]", err);
    return NextResponse.json({ error: "Failed to decrypt document file" }, { status: 500 });
  }
}
