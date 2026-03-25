import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getTags = unstable_cache(
  async () => {
    const tags = await prisma.blogTag.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            posts: true,
          },
        },
      },
    });

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      postCount: tag._count.posts,
    }));
  },
  ["blog-tags"],
  { revalidate: 300 }
);

export async function GET() {
  try {
    const tags = await getTags();
    return Response.json(tags);
  } catch (error) {
    console.error("Failed to fetch tags:", error);
    return Response.json({ error: "Failed to fetch tags" }, { status: 500 });
  }
}
