import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceService, ResourceCategoryService } from "@/lib/services/resources/resource-service";
import { uploadFile } from "@/lib/storage/minio";
import { generateThumbnail } from "@/lib/services/thumbnail-service";
import { validateFormData } from "@/lib/validations";
import { resourceCreateSchema } from "@/lib/validations/schemas";
import { generateSlug } from "@/lib/validations/sanitize";
import { z } from "zod";

// Query params schema
const resourceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(["DOCUMENT", "VIDEO", "AUDIO", "IMAGE", "ARTICLE", "EXTERNAL"]).optional(),
  category: z.string().max(100).optional(),
  accessLevel: z.enum(["PUBLIC", "REGISTERED", "MEMBER", "ADMIN"]).optional(),
  search: z.string().max(200).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

// GET /api/admin/resources - List all resources (admin)
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);

    // Validate query params
    const queryParams = Object.fromEntries(searchParams.entries());
    const queryValidation = resourceQuerySchema.safeParse(queryParams);

    if (!queryValidation.success) {
      return NextResponse.json(
        {
          error: "Invalid query parameters",
          details: queryValidation.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const { page, limit, type, category, accessLevel, search, isActive } = queryValidation.data;

    const filter = {
      type: type || undefined,
      categoryId: category || undefined,
      accessLevel: accessLevel || undefined,
      search: search || undefined,
      isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
    };

    const { resources, total } = await ResourceService.list(filter, page, limit);

    // Get stats
    const stats = await prisma.resources.aggregate({
      _count: { _all: true },
      _sum: { viewCount: true, downloadCount: true },
      where: { isActive: true },
    });

    const typeCounts = await prisma.resources.groupBy({
      by: ["type"],
      _count: { _all: true },
      where: { isActive: true },
    });

    return NextResponse.json({
      resources,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        total: stats._count._all,
        totalViews: stats._sum.viewCount || 0,
        totalDownloads: stats._sum.downloadCount || 0,
        byType: typeCounts.map((t) => ({ type: t.type, count: t._count._all })),
      },
    });
  } catch (error) {
    console.error("Error listing admin resources:", error);
    return NextResponse.json({ error: "Failed to list resources" }, { status: 500 });
  }
}

// POST /api/admin/resources - Create resource
export async function POST(request: NextRequest) {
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

    const formData = await request.formData();

    // Extract and validate form data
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

    const validation = resourceCreateSchema.safeParse(rawData);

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
    const slug = data.slug || generateSlug(data.title);

    // Handle file upload
    const file = formData.get("file") as File | null;
    let filePath: string | undefined;
    let fileName: string | undefined;
    let fileType: string | undefined;
    let fileSize: number | undefined;
    let thumbnailPath: string | undefined;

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

      const typeAllowed = allowedTypes[data.type];
      if (typeAllowed && typeAllowed.length > 0 && !typeAllowed.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type for ${data.type}. Allowed: ${allowedTypes[data.type].join(', ') || 'None'}` },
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
      const upload = await uploadFile(buffer, sanitizedName, file.type, data.type.toLowerCase() + "s");
      filePath = upload.path;
      fileName = sanitizedName;
      fileType = upload.mimeType;
      fileSize = upload.size;

      // Generate thumbnail for images
      if (data.type === "IMAGE" && buffer) {
        const tempResourceId = crypto.randomUUID();
        const thumbnail = await generateThumbnail(buffer, tempResourceId, fileType, data.type);
        if (thumbnail) {
          thumbnailPath = thumbnail;
        }
      }
    }

    // Create resource (data is already sanitized by Zod)
    const resource = await ResourceService.create({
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
      thumbnailPath,
      externalUrl: data.externalUrl,
      embedCode: undefined,
      accessLevel: data.accessLevel,
      featured: data.featured,
      requiresAuth: data.requiresAuth,
      author: data.author,
      source: data.source,
      tags: data.tags,
      createdBy: session.user.id,
    });

    return NextResponse.json({ success: true, resource });
  } catch (error) {
    console.error("Error creating resource:", error);
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500 });
  }
}
