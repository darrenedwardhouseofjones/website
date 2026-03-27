import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { validateBody } from "@/lib/validations";
import { blogPostCreateSchema } from "@/lib/validations/schemas";
import { generateSlug } from "@/lib/validations/sanitize";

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

    // Validate request body with Zod
    const validation = await validateBody(request, blogPostCreateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    // Generate slug if not provided
    const slug = data.slug || generateSlug(data.title);

    // Check if slug is unique
    const existingPost = await prisma.blogPost.findUnique({
      where: { slug },
    });

    if (existingPost) {
      return Response.json(
        { error: "A post with this slug already exists" },
        { status: 400 }
      );
    }

    // Create the post (data is already sanitized by Zod)
    const post = await prisma.blogPost.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt || null,
        content: data.content,
        coverImage: data.coverImage || null,
        imageAlt: null,
        categoryId: data.categoryId || null,
        author: data.author || session.user.name || "Anonymous",
        authorId: session.user.id,
        status: data.status || "DRAFT",
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        featured: data.featured || false,
        allowComments: true,
        metaTitle: data.title,
        metaDescription: data.excerpt || null,
        readTime: calculateReadTime(data.content),
      },
    });

    // Create tag connections if tags provided
    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        // Sanitize tag name and generate slug
        const sanitizedTagName = tagName.toLowerCase().trim();

        // Find or create the tag
        const tag = await prisma.blogTag.upsert({
          where: { name: sanitizedTagName },
          create: {
            name: sanitizedTagName,
            slug: generateSlug(sanitizedTagName),
          },
          update: {},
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

// Helper function to calculate read time
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}
