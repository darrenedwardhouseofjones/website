import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const project = await prisma.projects.findUnique({
      where: { slug },
    });

    if (!project || !project.isActive) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Increment view count
    await prisma.projects.update({
      where: { id: project.id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({
      project: {
        ...project,
        goalAmountDisplay: (project.goalAmount / 100).toFixed(0),
        raisedAmountDisplay: (project.raisedAmount / 100).toFixed(0),
        progress: project.goalAmount > 0
          ? Math.round((project.raisedAmount / project.goalAmount) * 100)
          : project.progress,
      },
    });
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}
