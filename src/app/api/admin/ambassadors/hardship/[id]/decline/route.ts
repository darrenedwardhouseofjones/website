import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { reviewNotes } = body;

    // Get the application
    const application = await prisma.hardshipApplication.findUnique({
      where: { id },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "PENDING" && application.status !== "UNDER_REVIEW") {
      return NextResponse.json(
        { error: "Application is not in a reviewable state" },
        { status: 400 }
      );
    }

    // Update the application
    const updated = await prisma.hardshipApplication.update({
      where: { id },
      data: {
        status: "DECLINED",
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNotes,
      },
    });

    return NextResponse.json({
      success: true,
      application: {
        id: updated.id,
        status: updated.status,
      },
    });
  } catch (error) {
    console.error("Failed to decline application:", error);
    return NextResponse.json(
      { error: "Failed to decline application" },
      { status: 500 }
    );
  }
}
