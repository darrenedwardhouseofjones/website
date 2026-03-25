import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET - List all projects (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status: status as any }),
      ...(category && { category: category as any }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { country: { contains: search, mode: "insensitive" as const } },
          { organization: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: [
          { featured: "desc" },
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.project.count({ where }),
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

    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.summary || !data.description || !data.country) {
      return NextResponse.json(
        { error: "Title, summary, description, and country are required" },
        { status: 400 }
      );
    }

    // Generate slug from title
    const slug = data.slug || data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Check slug uniqueness
    const existing = await prisma.project.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A project with this slug already exists" },
        { status: 400 }
      );
    }

    // Convert amounts to cents
    const goalAmount = data.goalAmount ? Math.round(parseFloat(data.goalAmount) * 100) : 0;
    const raisedAmount = data.raisedAmount ? Math.round(parseFloat(data.raisedAmount) * 100) : 0;

    const project = await prisma.project.create({
      data: {
        title: data.title,
        slug,
        summary: data.summary,
        description: data.description,
        coverImage: data.coverImage || null,
        category: data.category || "HUMANITARIAN",
        status: data.status || "ACTIVE",
        tags: data.tags || [],
        country: data.country,
        countryCode: data.countryCode || null,
        region: data.region || null,
        city: data.city || null,
        latitude: data.latitude ? parseFloat(data.latitude) : null,
        longitude: data.longitude ? parseFloat(data.longitude) : null,
        organization: data.organization || null,
        organizationType: data.organizationType || null,
        websiteUrl: data.websiteUrl || null,
        donateUrl: data.donateUrl || null,
        progress: data.progress || 0,
        goalAmount,
        raisedAmount,
        currency: data.currency || "USD",
        donorCount: data.donorCount || 0,
        beneficiaryCount: data.beneficiaryCount || 0,
        volunteerCount: data.volunteerCount || 0,
        volunteerNeeded: data.volunteerNeeded || 0,
        staffCount: data.staffCount || 0,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        featured: data.featured || false,
        sortOrder: data.sortOrder || 0,
        isActive: data.isActive ?? true,
      },
    });

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
