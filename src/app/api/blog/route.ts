import { prisma } from "@/lib/prisma";
import { validateSearchParams } from "@/lib/validations";
import { blogQuerySchema } from "@/lib/validations/schemas";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, blogQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, category } = queryValidation.data;

    const skip = (page - 1) * limit;

    const where = {
      status: "PUBLISHED" as const,
      ...(category && {
        category: { slug: category }
      }),
    };

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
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
      }),
      prisma.blogPost.count({ where }),
    ]);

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
