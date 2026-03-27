import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { validateBody, validationError } from "@/lib/validations";
import { projectUpdateSchema, cuidSchema } from "@/lib/validations/schemas";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return {
      success: false,
      error: validationError("Invalid project ID format"),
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

    const project = await prisma.projects.findUnique({
      where: { id: idValidation.data },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      project: {
        ...project,
        goalAmountDisplay: (project.goalAmount / 100).toFixed(0),
        raisedAmountDisplay: (project.raisedAmount / 100).toFixed(0),
      },
    });
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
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
    const validation = await validateBody(request, projectUpdateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    // Check if project exists
    const existing = await prisma.projects.findUnique({ where: { id: idValidation.data } });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check slug uniqueness if changing
    if (data.slug && data.slug !== existing.slug) {
      const slugExists = await prisma.projects.findFirst({
        where: { slug: data.slug, NOT: { id: idValidation.data } },
      });
      if (slugExists) {
        return NextResponse.json(
          { error: "A project with this slug already exists" },
          { status: 400 }
        );
      }
    }

    // Convert amounts to cents (already validated as number by Zod)
    const goalAmount = data.goalAmount !== undefined
      ? Math.round(data.goalAmount * 100)
      : existing.goalAmount;
    const raisedAmount = existing.raisedAmount;

    // Calculate progress
    const progress = goalAmount > 0
      ? Math.round((raisedAmount / goalAmount) * 100)
      : existing.progress;

    const project = await prisma.projects.update({
      where: { id: idValidation.data },
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        description: data.description,
        coverImage: data.coverImage,
        category: data.category,
        status: data.status,
        tags: data.tags,
        country: data.country,
        countryCode: data.country,
        region: null,
        city: null,
        latitude: null,
        longitude: null,
        organization: data.organization,
        organizationType: null,
        websiteUrl: data.websiteUrl,
        donateUrl: null,
        progress,
        goalAmount,
        raisedAmount,
        currency: "USD",
        donorCount: existing.donorCount,
        beneficiaryCount: existing.beneficiaryCount,
        volunteerCount: existing.volunteerCount,
        volunteerNeeded: existing.volunteerNeeded,
        staffCount: existing.staffCount,
        start_date: data.startDate ? new Date(data.startDate) : null,
        end_date: data.endDate ? new Date(data.endDate) : null,
        featured: data.featured,
        sortOrder: 0,
        isActive: data.status === 'ACTIVE',
      },
    });

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to update project:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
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

    await prisma.projects.delete({ where: { id: idValidation.data } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete project:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
