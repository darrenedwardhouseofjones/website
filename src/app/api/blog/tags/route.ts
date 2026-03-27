import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getTags = unstable_cache(
  async () => {
    const tags = await prisma.blog_tags.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            blog_post_tags: true,
          },
        },
      },
    });

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      postCount: tag._count.blog_post_tags,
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
