import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceCategoryService } from "@/lib/services/resources/resource-service";

// GET /api/admin/resources/categories - List categories
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const categories = await ResourceCategoryService.list(true);
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error listing categories:", error);
    return NextResponse.json({ error: "Failed to list categories" }, { status: 500 });
  }
}

// POST /api/admin/resources/categories - Create category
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

    const body = await request.json();
    const { name, slug, description, icon, color, showInNav } = body;

    const category = await ResourceCategoryService.create({
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, "-"),
      description,
      icon,
      color,
      showInNav: showInNav ?? true,
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
