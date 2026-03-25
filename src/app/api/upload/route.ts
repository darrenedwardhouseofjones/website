import { NextRequest, NextResponse } from "next/server";
import { uploadFile, getPresignedUrl } from "@/lib/storage/minio";

// Allowed file types for different upload purposes
const ALLOWED_TYPES: Record<string, string[]> = {
  "ambassador-photo": ["image/jpeg", "image/png", "image/webp"],
  "resource": ["application/pdf", "image/jpeg", "image/png", "image/webp", "video/mp4", "audio/mpeg"],
};

const MAX_SIZES: Record<string, number> = {
  "ambassador-photo": 5 * 1024 * 1024, // 5MB
  "resource": 100 * 1024 * 1024, // 100MB
};

// POST /api/upload - Upload a file
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const type = formData.get("type") as string || "resource";

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ALLOWED_TYPES[type] || ALLOWED_TYPES["resource"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid file type. Allowed: ${allowedTypes.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = MAX_SIZES[type] || MAX_SIZES["resource"];
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Maximum size: ${Math.round(maxSize / 1024 / 1024)}MB` },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to MinIO
    const result = await uploadFile(
      buffer,
      file.name,
      file.type,
      type
    );

    // Generate presigned URL for temporary access
    const url = await getPresignedUrl(result.path, 3600); // 1 hour

    return NextResponse.json({
      success: true,
      path: result.path,
      url,
      size: result.size,
      mimeType: result.mimeType,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
