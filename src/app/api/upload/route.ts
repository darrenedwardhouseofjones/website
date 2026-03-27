import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { uploadFile, getPresignedUrl } from "@/lib/storage/minio";

// Allowed file types for different upload purposes
const ALLOWED_TYPES: Record<string, readonly string[]> = {
  "ambassador-photo": ["image/jpeg", "image/png", "image/webp"] as const,
  "resource": ["application/pdf", "image/jpeg", "image/png", "image/webp", "video/mp4", "audio/mpeg"] as const,
  "document": ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] as const,
} as const;

const MAX_SIZES: Record<string, number> = {
  "ambassador-photo": 5 * 1024 * 1024, // 5MB
  "resource": 100 * 1024 * 1024, // 100MB
  "document": 25 * 1024 * 1024, // 25MB
};

// Valid upload types
const uploadTypeSchema = z.enum(["ambassador-photo", "resource", "document"]).default("resource");

// File validation schema
const fileSchema = z.custom<File>((file) => file instanceof File, {
  message: "Expected a File object",
});

// POST /api/upload - Upload a file
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Get and validate file
    const fileEntry = formData.get("file");
    if (!fileEntry || !(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "No file provided or invalid file" },
        { status: 400 }
      );
    }
    const file = fileEntry as File;

    // Get and validate type parameter
    const typeEntry = formData.get("type");
    const typeResult = uploadTypeSchema.safeParse(typeEntry || "resource");

    if (!typeResult.success) {
      return NextResponse.json(
        {
          error: "Invalid upload type",
          details: typeResult.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }
    const type = typeResult.data;

    // Validate file type against allowed types for this upload category
    const allowedTypes = ALLOWED_TYPES[type];
    if (!allowedTypes.includes(file.type as any)) {
      return NextResponse.json(
        {
          error: `Invalid file type '${file.type}'. Allowed types: ${allowedTypes.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = MAX_SIZES[type];
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum: ${Math.round(maxSize / 1024 / 1024)}MB` },
        { status: 400 }
      );
    }

    // Validate file name (prevent path traversal)
    const sanitizedName = file.name
      .replace(/\.\./g, '') // Remove parent directory references
      .replace(/[\/\\]/g, '_') // Replace path separators
      .replace(/[^\w\s\-\.]/g, '') // Keep only word chars, spaces, hyphens, dots
      .trim();

    if (!sanitizedName || sanitizedName.length < 1) {
      return NextResponse.json(
        { error: "Invalid file name" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to MinIO
    const result = await uploadFile(
      buffer,
      sanitizedName,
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
