import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getCategories = unstable_cache(
  async () => {
    const categories = await prisma.blogCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: {
            posts: {
              where: {
                status: "PUBLISHED",
                publishedAt: { lte: new Date() },
              },
            },
          },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      color: cat.color,
      icon: cat.icon,
      sortOrder: cat.sortOrder,
      postCount: cat._count.posts,
    }));
  },
  ["blog-categories"],
  { revalidate: 300 }
);

export async function GET() {
  try {
    const categories = await getCategories();
    return Response.json(categories);
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return Response.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
