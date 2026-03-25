import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const post = await prisma.blogPost.findUnique({
      where: { id },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Transform tags for frontend
    const transformedPost = {
      ...post,
      tags: post.tags.map((t) => t.tag.name),
    };

    return NextResponse.json({ post: transformedPost });
  } catch (error) {
    console.error("Failed to fetch post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Check if slug is unique (excluding current post)
    if (data.slug) {
      const existingPost = await prisma.blogPost.findFirst({
        where: {
          slug: data.slug,
          NOT: { id },
        },
      });

      if (existingPost) {
        return NextResponse.json(
          { error: "A post with this slug already exists" },
          { status: 400 }
        );
      }
    }

    // Calculate read time
    const wordsPerMinute = 200;
    const wordCount = data.content.trim().split(/\s+/).length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        content: data.content,
        coverImage: data.coverImage || null,
        imageAlt: data.imageAlt || null,
        categoryId: data.categoryId || null,
        author: data.author || "Anonymous",
        status: data.status,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        featured: data.featured || false,
        allowComments: data.allowComments ?? true,
        metaTitle: data.metaTitle || data.title,
        metaDescription: data.metaDescription || data.excerpt || null,
        readTime,
      },
    });

    // Update tags
    if (data.tags !== undefined) {
      // Delete existing tag connections
      await prisma.blogPostTag.deleteMany({
        where: { postId: id },
      });

      // Create new tag connections
      for (const tagName of data.tags) {
        const tag = await prisma.blogTag.upsert({
          where: { name: tagName },
          create: {
            name: tagName,
            slug: tagName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, ""),
          },
          update: {},
        });
        await prisma.blogPostTag.create({
          data: {
            postId: post.id,
            tagId: tag.id,
          },
        });
      }
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Failed to update post:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Delete tag connections first (cascade should handle this, but let's be explicit)
    await prisma.blogPostTag.deleteMany({
      where: { postId: id },
    });

    await prisma.blogPost.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
