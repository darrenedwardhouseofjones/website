import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { validateBody, validateSearchParams } from "@/lib/validations";
import { projectCreateSchema, projectQuerySchema } from "@/lib/validations/schemas";
import { generateSlug } from "@/lib/validations/sanitize";

// GET - List all projects (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const validation = validateSearchParams(searchParams, projectQuerySchema);

    if ('error' in validation) {
      return validation.error;
    }

    const { page, limit, status, category, search } = validation.data;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(category && { category }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { country: { contains: search, mode: "insensitive" as const } },
          { organization: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [projects, total] = await Promise.all([
      prisma.projects.findMany({
        where,
        orderBy: [
          { featured: "desc" },
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.projects.count({ where }),
    ]);

    return NextResponse.json({
      projects: projects.map((p) => ({
        ...p,
        goalAmountDisplay: (p.goalAmount / 100).toFixed(0),
        raisedAmountDisplay: (p.raisedAmount / 100).toFixed(0),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

// POST - Create new project
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Validate request body with Zod
    const validation = await validateBody(request, projectCreateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    // Generate slug from title if not provided
    const slug = data.slug || generateSlug(data.title);

    // Check slug uniqueness
    const existing = await prisma.projects.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A project with this slug already exists" },
        { status: 400 }
      );
    }

    // Convert amounts to cents (already validated as number by Zod)
    const goalAmount = data.goalAmount ? Math.round(data.goalAmount * 100) : 0;

    const project = await prisma.projects.create({
      data: {
        id: crypto.randomUUID(),
        title: data.title,
        slug,
        summary: data.summary,
        description: data.description,
        coverImage: data.coverImage || null,
        category: data.category,
        status: data.status,
        tags: data.tags || [],
        country: data.country,
        countryCode: data.country,
        region: null,
        city: null,
        latitude: null,
        longitude: null,
        organization: data.organization || null,
        organizationType: null,
        websiteUrl: data.websiteUrl || null,
        donateUrl: null,
        progress: 0,
        goalAmount,
        raisedAmount: 0,
        currency: "USD",
        donorCount: 0,
        beneficiaryCount: 0,
        volunteerCount: 0,
        volunteerNeeded: 0,
        staffCount: 0,
        start_date: data.startDate ? new Date(data.startDate) : null,
        end_date: data.endDate ? new Date(data.endDate) : null,
        featured: data.featured || false,
        sortOrder: 0,
        isActive: data.status === 'ACTIVE',
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
