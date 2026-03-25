import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceService, ResourceCategoryService } from "@/lib/services/resources/resource-service";
import { uploadFile } from "@/lib/storage/minio";
import { generateThumbnail } from "@/lib/services/thumbnail-service";

// GET /api/admin/resources - List all resources (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check admin role
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some((ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "DOCUMENT" | "VIDEO" | "AUDIO" | "IMAGE" | "ARTICLE" | "EXTERNAL" | null;
    const category = searchParams.get("category");
    const accessLevel = searchParams.get("accessLevel") as "PUBLIC" | "REGISTERED" | "MEMBER" | "ADMIN" | null;
    const search = searchParams.get("search");
    const isActive = searchParams.get("isActive");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const filter = {
      type: type || undefined,
      categoryId: category || undefined,
      accessLevel: accessLevel || undefined,
      search: search || undefined,
      isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
    };

    const { resources, total } = await ResourceService.list(filter, page, limit);

    // Get stats
    const stats = await prisma.resource.aggregate({
      _count: { _all: true },
      _sum: { viewCount: true, downloadCount: true },
      where: { isActive: true },
    });

    const typeCounts = await prisma.resource.groupBy({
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
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some((ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();

    const title = formData.get("title") as string;
    const slug = formData.get("slug") as string;
    const description = formData.get("description") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as "DOCUMENT" | "VIDEO" | "AUDIO" | "IMAGE" | "ARTICLE" | "EXTERNAL";
    const categoryId = formData.get("categoryId") as string;
    const accessLevel = (formData.get("accessLevel") as "PUBLIC" | "REGISTERED" | "MEMBER" | "ADMIN") || "PUBLIC";
    const featured = formData.get("featured") === "true";
    const requiresAuth = formData.get("requiresAuth") === "true";
    const author = formData.get("author") as string;
    const source = formData.get("source") as string;
    const externalUrl = formData.get("externalUrl") as string;
    const embedCode = formData.get("embedCode") as string;
    const tags = formData.get("tags") ? JSON.parse(formData.get("tags") as string) : [];

    // Handle file upload
    const file = formData.get("file") as File | null;
    let filePath: string | undefined;
    let fileName: string | undefined;
    let fileType: string | undefined;
    let fileSize: number | undefined;
    let thumbnailPath: string | undefined;

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await uploadFile(buffer, file.name, file.type, type.toLowerCase() + "s");
      filePath = upload.path;
      fileName = file.name;
      fileType = upload.mimeType;
      fileSize = upload.size;

      // Generate thumbnail for images
      if (type === "IMAGE" && buffer) {
        const tempResourceId = crypto.randomUUID();
        const thumbnail = await generateThumbnail(buffer, tempResourceId, fileType, type);
        if (thumbnail) {
          thumbnailPath = thumbnail;
        }
      }
    }

    // Create resource
    const resource = await ResourceService.create({
      title,
      slug: slug || undefined,
      description,
      content,
      type: type || "DOCUMENT",
      categoryId: categoryId || undefined,
      fileName,
      filePath,
      fileType,
      fileSize,
      thumbnailPath,
      externalUrl,
      embedCode,
      accessLevel,
      featured,
      requiresAuth,
      author,
      source,
      tags,
      createdBy: session.user.id,
    });

    return NextResponse.json({ success: true, resource });
  } catch (error) {
    console.error("Error creating resource:", error);
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500 });
  }
}
