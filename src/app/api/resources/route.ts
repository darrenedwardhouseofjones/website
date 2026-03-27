import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ResourceService, ResourceCategoryService } from "@/lib/services/resources/resource-service";
import { validateSearchParams } from "@/lib/validations";
import { resourcesQuerySchema } from "@/lib/validations/schemas";

// GET /api/resources - List resources (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, resourcesQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, type, category, search, featured } = queryValidation.data;

    // Public only shows PUBLIC access level resources
    const filter = {
      type: type || undefined,
      categoryId: category || undefined,
      search: search || undefined,
      featured: featured === "true" ? true : featured === "false" ? false : undefined,
      accessLevel: "PUBLIC" as const,
      isActive: true,
    };

    const { resources, total } = await ResourceService.list(filter, page, limit);

    return NextResponse.json({
      resources: resources.map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        description: r.description,
        type: r.type,
        category: r.category,
        thumbnailPath: r.thumbnailPath,
        author: r.author,
        publishedAt: r.publishedAt,
        featured: r.featured,
        viewCount: r.viewCount,
        downloadCount: r.downloadCount,
        tags: r.tags.map((t: { resource_tags: { name: string } }) => t.resource_tags.name),
        createdAt: r.createdAt,
        // Never expose file paths
        hasFile: !!r.filePath,
        fileName: r.fileName,
        fileType: r.fileType,
        fileSize: r.fileSize,
        externalUrl: r.externalUrl,
        duration: r.duration,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error listing resources:", error);
    return NextResponse.json({ error: "Failed to list resources" }, { status: 500 });
  }
}
