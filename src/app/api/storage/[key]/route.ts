import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStorageProvider } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;

  try {
    // Verify attachment exists in database
    const attachment = await prisma.attachment.findUnique({
      where: { storageKey: key },
      select: { id: true, mimeType: true, filename: true },
    });

    if (!attachment) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const provider = getStorageProvider();
    const url = await provider.getUrl(key);

    // For local storage, serve the file directly
    if (url.startsWith("/api/storage/")) {
      const { promises: fs } = await import("node:fs");
      const path = (await import("node:path")).default;
      
      const basePath = path.join(process.cwd(), ".storage", "uploads");
      const normalizedKey = path.normalize(key);
      
      // Prevent path traversal
      if (normalizedKey.startsWith("..") || path.isAbsolute(normalizedKey)) {
        return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
      }
      
      const fullPath = path.join(basePath, normalizedKey);
      
      try {
        const fileBuffer = await fs.readFile(fullPath);
        
        return new NextResponse(fileBuffer, {
          headers: {
            "Content-Type": attachment.mimeType,
            "Content-Disposition": `inline; filename="${attachment.filename || "file"}"`,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      } catch {
        return NextResponse.json({ error: "File not found on disk" }, { status: 404 });
      }
    }

    // For external storage providers, redirect to the signed URL
    return NextResponse.redirect(url);
  } catch (err) {
    console.error("Storage fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}