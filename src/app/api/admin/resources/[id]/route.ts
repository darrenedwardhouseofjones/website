import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceService } from "@/lib/services/resources/resource-service";
import { uploadFile, deleteFile } from "@/lib/storage/minio";
import { validationError } from "@/lib/validations";
import { resourceUpdateSchema, cuidSchema } from "@/lib/validations/schemas";
import { generateSlug, sanitizeString } from "@/lib/validations/sanitize";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return {
      success: false,
      error: validationError("Invalid resource ID format"),
    };
  }
  return { success: true, data: result.data };
}

// GET /api/admin/resources/[id] - Get single resource
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    const resource = await prisma.resources.findUnique({
      where: { id: idValidation.data },
      include: {
        resource_categories: { select: { id: true, name: true, slug: true } },
        resource_tag_rels: {
          include: { resource_tags: { select: { id: true, name: true } } },
        },
      },
    });

    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    return NextResponse.json({ resource });
  } catch (error) {
    console.error("Error fetching resource:", error);
    return NextResponse.json({ error: "Failed to fetch resource" }, { status: 500 });
  }
}

// PUT /api/admin/resources/[id] - Update resource
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Check if resource exists
    const existingResource = await prisma.resources.findUnique({
      where: { id: idValidation.data },
      select: { id: true, filePath: true },
    });

    if (!existingResource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    const formData = await request.formData();

    // Extract and validate form data with Zod
    const rawData: Record<string, unknown> = {
      title: formData.get("title"),
      slug: formData.get("slug") || undefined,
      description: formData.get("description") || undefined,
      content: formData.get("content") || undefined,
      type: formData.get("type"),
      categoryId: formData.get("categoryId") || undefined,
      accessLevel: formData.get("accessLevel") || "PUBLIC",
      featured: formData.get("featured") === "true",
      requiresAuth: formData.get("requiresAuth") === "true",
      author: formData.get("author") || undefined,
      source: formData.get("source") || undefined,
      externalUrl: formData.get("externalUrl") || undefined,
      tags: formData.get("tags") ? JSON.parse(formData.get("tags") as string) : [],
    };

    const validation = resourceUpdateSchema.safeParse(rawData);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Generate slug if not provided
    const slug = data.slug || (data.title ? generateSlug(data.title) : undefined);

    // Handle file upload
    const file = formData.get("file") as File | null;
    const removeFile = formData.get("removeFile") === "true";
    let filePath: string | undefined = existingResource.filePath || undefined;
    let fileName: string | undefined;
    let fileType: string | undefined;
    let fileSize: number | undefined;

    // If removing existing file or uploading new file, delete old file
    if ((removeFile || (file && file.size > 0)) && existingResource.filePath) {
      try {
        await deleteFile(existingResource.filePath);
      } catch (e) {
        console.warn("Failed to delete old file:", e);
      }
      if (removeFile) {
        filePath = undefined;
      }
    }

    // Upload new file if provided
    if (file && file.size > 0) {
      // Validate file type
      const allowedTypes: Record<string, string[]> = {
        DOCUMENT: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
        VIDEO: ["video/mp4", "video/webm"],
        AUDIO: ["audio/mpeg", "audio/wav", "audio/ogg"],
        IMAGE: ["image/jpeg", "image/png", "image/webp", "image/gif"],
        ARTICLE: [],
        EXTERNAL: [],
      };

      const typeAllowed = data.type ? allowedTypes[data.type] : null;
      if (typeAllowed && typeAllowed.length > 0 && !typeAllowed.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type for ${data.type}. Allowed: ${typeAllowed.join(', ') || 'None'}` },
          { status: 400 }
        );
      }

      // Sanitize file name
      const sanitizedName = file.name
        .replace(/\.\./g, '')
        .replace(/[\/\\]/g, '_')
        .replace(/[^\w\s\-\.]/g, '')
        .trim();

      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await uploadFile(buffer, sanitizedName, file.type, (data.type || 'DOCUMENT').toLowerCase() + "s");
      filePath = upload.path;
      fileName = sanitizedName;
      fileType = upload.mimeType;
      fileSize = upload.size;
    }

    // Update resource (data is already sanitized by Zod)
    const resource = await ResourceService.update(idValidation.data, {
      title: data.title,
      slug,
      description: data.description,
      content: data.content,
      type: data.type,
      categoryId: data.categoryId,
      fileName,
      filePath,
      fileType,
      fileSize,
      externalUrl: data.externalUrl,
      embedCode: undefined,
      accessLevel: data.accessLevel,
      featured: data.featured,
      requiresAuth: data.requiresAuth,
      author: data.author,
      source: data.source,
      tags: data.tags,
    });

    return NextResponse.json({ success: true, resource });
  } catch (error) {
    console.error("Error updating resource:", error);
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 });
  }
}

// DELETE /api/admin/resources/[id] - Delete resource
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Get resource to delete file
    const resource = await prisma.resources.findUnique({
      where: { id: idValidation.data },
      select: { id: true, filePath: true },
    });

    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    // Delete file from storage
    if (resource.filePath) {
      try {
        await deleteFile(resource.filePath);
      } catch (e) {
        console.warn("Failed to delete file from storage:", e);
      }
    }

    // Delete resource (cascade will handle tags and downloads)
    await prisma.resources.delete({
      where: { id: idValidation.data },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting resource:", error);
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}
