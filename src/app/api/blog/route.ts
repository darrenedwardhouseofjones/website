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
        blog_categories: { slug: category }
      }),
    };

    const [posts, total] = await Promise.all([
      prisma.blog_posts.findMany({
        where,
        include: {
          blog_categories: true,
          blog_post_tags: {
            include: {
              blog_tags: true,
            },
          },
        },
        orderBy: [
          { featured: "desc" },
          { published_at: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.blog_posts.count({ where }),
    ]);

    // Transform posts for frontend
    const transformedPosts = posts.map((post) => ({
      ...post,
      tags: post.blog_post_tags.map((t) => t.blog_tags),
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
