import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const post = await prisma.blog_posts.findUnique({
      where: {
        slug,
        status: "PUBLISHED",
      },
      include: {
        blog_categories: true,
        blog_post_tags: {
          include: {
            blog_tags: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment view count
    await prisma.blog_posts.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    });

    // Transform tags for frontend
    const transformedPost = {
      ...post,
      tags: post.blog_post_tags.map((t) => t.blog_tags),
    };

    return NextResponse.json(transformedPost);
  } catch (error) {
    console.error("Failed to fetch blog post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}
