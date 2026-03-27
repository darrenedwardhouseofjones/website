import { NextRequest, NextResponse } from "next/server";
import { ResourceService } from "@/lib/services/resources/resource-service";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/resources/[slug] - Get single resource with download token
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const resource = await ResourceService.getBySlug(slug);

    if (!resource || !resource.isActive) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    // Get user session and membership info
    const session = await getServerSession(authOptions);
    let user: { id: string; membershipType: string } | null = null;

    if (session?.user) {
      const dbUser = await prisma.users.findUnique({
        where: { id: session.user.id },
        select: { id: true, membershipType: true },
      });
      if (dbUser) {
        user = { id: dbUser.id, membershipType: dbUser.membershipType };
      }
    }

    // Check access
    const access = await ResourceService.checkAccess(resource, user);

    if (!access.canView) {
      return NextResponse.json(
        {
          error: access.reason || "Access denied",
          requiresAuth: resource.accessLevel === "REGISTERED" || resource.accessLevel === "MEMBER",
          accessLevel: resource.accessLevel,
        },
        { status: 403 }
      );
    }

    // Increment view count
    await ResourceService.incrementViewCount(resource.id);

    // Generate download token if user can download
    let downloadUrl: string | null = null;
    if (access.canDownload && resource.filePath) {
      const token = await ResourceService.generateDownloadToken(
        resource.id,
        user?.id,
        60 // 60 minutes expiry
      );
      downloadUrl = `/api/resources/download?token=${token}`;
    }

    return NextResponse.json({
      resource: {
        id: resource.id,
        title: resource.title,
        slug: resource.slug,
        description: resource.description,
        content: resource.content,
        type: resource.type,
        category: resource.resource_categories,
        thumbnailPath: resource.thumbnailPath,
        author: resource.author,
        source: resource.source,
        publishedAt: resource.publishedAt,
        featured: resource.featured,
        viewCount: resource.viewCount,
        downloadCount: resource.downloadCount,
        tags: resource.resource_tag_rels.map((t: { resource_tags: { name: string } }) => t.resource_tags.name),
        createdAt: resource.createdAt,
        // File info (never expose actual path)
        hasFile: !!resource.filePath,
        fileName: resource.fileName,
        fileType: resource.fileType,
        fileSize: resource.fileSize,
        duration: resource.duration,
        // External content
        externalUrl: resource.externalUrl,
        embedCode: resource.embedCode,
      },
      download: downloadUrl ? { url: downloadUrl, expiresAt: new Date(Date.now() + 60 * 60 * 1000) } : null,
      access: {
        canView: access.canView,
        canDownload: access.canDownload,
        accessLevel: resource.accessLevel,
      },
    });
  } catch (error) {
    console.error("Error fetching resource:", error);
    return NextResponse.json({ error: "Failed to fetch resource" }, { status: 500 });
  }
}
