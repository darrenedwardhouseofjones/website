import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceService } from "@/lib/services/resources/resource-service";
import { uploadFile, deleteFile } from "@/lib/storage/minio";

// GET /api/admin/resources/[id] - Get single resource
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const { id } = await params;

    const resource = await prisma.resource.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: {
          include: { tag: { select: { id: true, name: true } } },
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
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some((ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Check if resource exists
    const existingResource = await prisma.resource.findUnique({
      where: { id },
      select: { id: true, filePath: true },
    });

    if (!existingResource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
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
    const author = formData.get("author") as string;
    const source = formData.get("source") as string;
    const externalUrl = formData.get("externalUrl") as string;
    const embedCode = formData.get("embedCode") as string;
    const tags = formData.get("tags") ? JSON.parse(formData.get("tags") as string) : [];
    const removeFile = formData.get("removeFile") === "true";

    // Handle file upload
    const file = formData.get("file") as File | null;
    let filePath: string | null = existingResource.filePath;
    let fileName: string | null = null;
    let fileType: string | null = null;
    let fileSize: number | null = null;

    // If removing existing file or uploading new file, delete old file
    if ((removeFile || (file && file.size > 0)) && existingResource.filePath) {
      try {
        await deleteFile(existingResource.filePath);
      } catch (e) {
        console.warn("Failed to delete old file:", e);
      }
      if (removeFile) {
        filePath = null;
      }
    }

    // Upload new file if provided
    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await uploadFile(buffer, file.name, file.type, type.toLowerCase() + "s");
      filePath = upload.path;
      fileName = file.name;
      fileType = upload.mimeType;
      fileSize = upload.size;
    }

    // Update resource
    const resource = await ResourceService.update(id, {
      title,
      slug,
      description,
      content,
      type,
      categoryId: categoryId || undefined,
      fileName: fileName || undefined,
      filePath,
      fileType: fileType || undefined,
      fileSize: fileSize || undefined,
      externalUrl,
      embedCode,
      accessLevel,
      featured,
      author,
      source,
      tags,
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
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some((ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Get resource to delete file
    const resource = await prisma.resource.findUnique({
      where: { id },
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
    await prisma.resource.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting resource:", error);
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}
