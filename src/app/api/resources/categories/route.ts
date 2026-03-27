import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/resources/categories - List all active categories (public)
export async function GET() {
  try {
    const categories = await prisma.resource_categories.findMany({
      where: {
        isActive: true,
        showInNav: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        color: true,
        _count: {
          select: {
            resources: {
              where: { isActive: true },
            },
          },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({
      categories: categories.map((cat) => ({
        ...cat,
        resourceCount: cat._count.resources,
      })),
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
