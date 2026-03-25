import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const posts = await prisma.blogPost.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            color: true,
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        publishedAt: "desc",
      },
    });

    return Response.json({ posts });
  } catch (error) {
    console.error("Failed to fetch posts:", error);
    return Response.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.content) {
      return Response.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Check if slug is unique
    const existingPost = await prisma.blogPost.findUnique({
      where: { slug: data.slug },
    });

    if (existingPost) {
      return Response.json(
        { error: "A post with this slug already exists" },
        { status: 400 }
      );
    }

    // Create the post
    const post = await prisma.blogPost.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        content: data.content,
        coverImage: data.coverImage || null,
        imageAlt: data.imageAlt || null,
        categoryId: data.categoryId || null,
        author: data.author || session.user.name || "Anonymous",
        authorId: session.user.id,
        status: data.status || "DRAFT",
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        featured: data.featured || false,
        allowComments: data.allowComments ?? true,
        metaTitle: data.metaTitle || data.title,
        metaDescription: data.metaDescription || data.excerpt || null,
        readTime: calculateReadTime(data.content),
      },
    });

    // Create tag connections if tags provided
    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        // Find or create the tag
        const tag = await prisma.blogTag.upsert({
          where: { name: tagName },
          create: {
            name: tagName,
            slug: tagName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, ""),
          },
        });

        // Create the post-tag connection
        await prisma.blogPostTag.create({
          data: {
            postId: post.id,
            tagId: tag.id,
          },
        });
      }
    }

    return Response.json({ post });
  } catch (error) {
    console.error("Failed to create post:", error);
    return Response.json({ error: "Failed to create post" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    const post = await prisma.blogPost.update({
      where: { id: params.id },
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
        readTime: calculateReadTime(data.content),
      },
    });

    // Update tags
    if (data.tags !== undefined) {
      // Delete existing tag connections
      await prisma.blogPostTag.deleteMany({
        where: { postId: params.id },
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
        });
        await prisma.blogPostTag.create({
          data: {
            postId: post.id,
            tagId: tag.id,
          },
        });
      }
    }

    return Response.json({ post });
  } catch (error) {
    console.error("Failed to update post:", error);
    return Response.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.blogPost.delete({
      where: { id: params.id },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Failed to delete post:", error);
    return Response.json({ error: "Failed to delete post" }, { status: 500 });
  }
}

// Helper function to calculate read time
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}
