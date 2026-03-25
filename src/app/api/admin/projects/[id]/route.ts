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

    const project = await prisma.project.findUnique({
      where: { id },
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
    const data = await request.json();

    // Check if project exists
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check slug uniqueness if changing
    if (data.slug && data.slug !== existing.slug) {
      const slugExists = await prisma.project.findFirst({
        where: { slug: data.slug, NOT: { id } },
      });
      if (slugExists) {
        return NextResponse.json(
          { error: "A project with this slug already exists" },
          { status: 400 }
        );
      }
    }

    // Convert amounts to cents
    const goalAmount = data.goalAmount !== undefined
      ? Math.round(parseFloat(data.goalAmount) * 100)
      : existing.goalAmount;
    const raisedAmount = data.raisedAmount !== undefined
      ? Math.round(parseFloat(data.raisedAmount) * 100)
      : existing.raisedAmount;

    // Calculate progress if not provided
    const progress = data.progress ?? (goalAmount > 0
      ? Math.round((raisedAmount / goalAmount) * 100)
      : existing.progress);

    const project = await prisma.project.update({
      where: { id },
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
        countryCode: data.countryCode,
        region: data.region,
        city: data.city,
        latitude: data.latitude ? parseFloat(data.latitude) : null,
        longitude: data.longitude ? parseFloat(data.longitude) : null,
        organization: data.organization,
        organizationType: data.organizationType,
        websiteUrl: data.websiteUrl,
        donateUrl: data.donateUrl,
        progress,
        goalAmount,
        raisedAmount,
        currency: data.currency,
        donorCount: data.donorCount,
        beneficiaryCount: data.beneficiaryCount,
        volunteerCount: data.volunteerCount,
        volunteerNeeded: data.volunteerNeeded,
        staffCount: data.staffCount,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        featured: data.featured,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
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

    await prisma.project.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete project:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
