import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceCategoryService } from "@/lib/services/resources/resource-service";
import { validateBody } from "@/lib/validations";
import { resourceCategoryCreateSchema } from "@/lib/validations/schemas";
import { generateSlug } from "@/lib/validations/sanitize";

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
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Validate request body with Zod
    const validation = await validateBody(request, resourceCategoryCreateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    const category = await ResourceCategoryService.create({
      name: data.name,
      slug: data.slug || generateSlug(data.name),
      description: data.description,
      icon: data.icon,
      color: data.color,
      showInNav: data.showInNav,
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
