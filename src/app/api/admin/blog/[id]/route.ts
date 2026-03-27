import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { validateBody, validationError } from "@/lib/validations";
import { blogPostUpdateSchema, cuidSchema } from "@/lib/validations/schemas";
import { generateSlug, sanitizeString } from "@/lib/validations/sanitize";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return {
      success: false,
      error: validationError("Invalid post ID format"),
    };
  }
  return { success: true, data: result.data };
}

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
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    const post = await prisma.blogPost.findUnique({
      where: { id: idValidation.data },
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
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Validate request body with Zod
    const validation = await validateBody(request, blogPostUpdateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    // Generate slug if not provided
    const slug = data.slug || generateSlug(data.title || '');

    // Check if slug is unique (excluding current post)
    const existingPost = await prisma.blogPost.findFirst({
      where: {
        slug,
        NOT: { id: idValidation.data },
      },
    });

    if (existingPost) {
      return NextResponse.json(
        { error: "A post with this slug already exists" },
        { status: 400 }
      );
    }

    // Calculate read time
    const wordsPerMinute = 200;
    const wordCount = (data.content || '').trim().split(/\s+/).length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);

    const post = await prisma.blogPost.update({
      where: { id: idValidation.data },
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt || null,
        content: data.content,
        coverImage: data.coverImage || null,
        imageAlt: null,
        categoryId: data.categoryId || null,
        author: data.author || "Anonymous",
        status: data.status || "DRAFT",
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        featured: data.featured || false,
        allowComments: true,
        metaTitle: data.title,
        metaDescription: data.excerpt || null,
        readTime,
      },
    });

    // Update tags
    if (data.tags !== undefined) {
      // Delete existing tag connections
      await prisma.blogPostTag.deleteMany({
        where: { postId: idValidation.data },
      });

      // Create new tag connections
      for (const tagName of data.tags) {
        const sanitizedName = sanitizeString(tagName.toLowerCase().trim());
        const tag = await prisma.blogTag.upsert({
          where: { name: sanitizedName },
          create: {
            name: sanitizedName,
            slug: generateSlug(sanitizedName),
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
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Delete tag connections first (cascade should handle this, but let's be explicit)
    await prisma.blogPostTag.deleteMany({
      where: { postId: idValidation.data },
    });

    await prisma.blogPost.delete({
      where: { id: idValidation.data },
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
