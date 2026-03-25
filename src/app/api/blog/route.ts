import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "9");
    const categorySlug = searchParams.get("category");

    const skip = (page - 1) * limit;

    const posts = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        ...(categorySlug && {
          category: { slug: categorySlug }
        }),
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: [
        { featured: "desc" },
        { publishedAt: "desc" },
      ],
      skip,
      take: limit,
    });

    const total = await prisma.blogPost.count({
      where: {
        status: "PUBLISHED",
      },
    });

    // Transform posts for frontend
    const transformedPosts = posts.map((post) => ({
      ...post,
      tags: post.tags.map((t) => t.tag),
    }));

    return Response.json({
      posts: transformedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch blog posts:", error);
    return Response.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
