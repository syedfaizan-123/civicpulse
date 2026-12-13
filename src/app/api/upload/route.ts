import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getStorageProvider, deleteFiles } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    
    const entityType = formData.get("entityType") as string;
    const entityId = formData.get("entityId") as string;
    const files = formData.getAll("files") as File[];

    if (!entityType || !entityId) {
      return NextResponse.json({ error: "entityType and entityId are required" }, { status: 400 });
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    // Verify entity ownership/access
    if (entityType === "challenge") {
      const challenge = await prisma.challenge.findUnique({
        where: { id: entityId },
        select: { posterId: true },
      });
      if (!challenge) {
        return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
      }
      if (challenge.posterId !== session.id && session.role === "STUDENT") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    } else if (entityType === "submission") {
      const submission = await prisma.submission.findUnique({
        where: { id: entityId },
        include: { team: true },
      });
      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }
      if (submission.team?.leadId !== session.id && session.role === "STUDENT") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: "Invalid entityType" }, { status: 400 });
    }

    // Convert files to upload format
    const uploadFilesData = [];
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      
      // Validate file
      const validation = validateUploadFile({
        mimeType: file.type,
        size: buffer.length,
        filename: file.name,
      });
      
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }

      uploadFilesData.push({
        buffer,
        filename: file.name,
        mimeType: file.type,
        entityType: entityType as "challenge" | "submission",
        entityId,
      });
    }

    // Upload files
    const provider = getStorageProvider();
    const results = await uploadFiles(uploadFilesData);

    // Save attachment records to database
    const attachments = await Promise.all(
      results.map((result) =>
        prisma.attachment.create({
          data: {
            storageKey: result.key,
            filename: result.filename,
            mimeType: result.mimeType,
            fileSize: result.size,
            challengeId: entityType === "challenge" ? entityId : null,
            submissionId: entityType === "submission" ? entityId : null,
          },
        })
      )
    );

    return NextResponse.json({ 
      ok: true, 
      attachments: attachments.map((a, i) => ({
        id: a.id,
        key: results[i].key,
        filename: a.filename,
        mimeType: a.mimeType,
        size: a.fileSize,
        url: results[i].url,
        createdAt: a.createdAt,
      }))
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const { key } = await req.json();
    
    if (!key) {
      return NextResponse.json({ error: "Storage key is required" }, { status: 400 });
    }

    // Verify attachment exists and user has permission
    const attachment = await prisma.attachment.findUnique({
      where: { storageKey: key },
      include: {
        challenge: { select: { posterId: true } },
        submission: { include: { team: { select: { leadId: true } } } },
      },
    });

    if (!attachment) {
      return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
    }

    // Check permissions
    let hasPermission = false;
    if (attachment.challenge) {
      hasPermission = attachment.challenge.posterId === session.id || session.role !== "STUDENT";
    } else if (attachment.submission) {
      hasPermission = attachment.submission.team?.leadId === session.id || session.role !== "STUDENT";
    }

    if (!hasPermission) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Delete from storage
    const provider = getStorageProvider();
    await provider.delete(key);

    // Delete from database
    await prisma.attachment.delete({
      where: { storageKey: key },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Delete failed" }, { status: 500 });
  }
}

// Re-export validation functions
import { validateUploadFile, uploadFiles, MAX_FILE_SIZE, ALLOWED_MIME_TYPES } from "@/lib/storage";