import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const application = await prisma.hardship_applications.findUnique({
      where: { id },
      include: {
        pay_it_forward_credits: {
          select: {
            id: true,
            amount: true,
            createdAt: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const formatted = {
      id: application.id,
      applicationNumber: application.applicationNumber,
      firstName: application.firstName,
      lastName: application.lastName,
      email: application.email,
      dateOfBirth: application.dateOfBirth.toISOString(),
      country: application.country,
      photoUrl: application.photoUrl,
      photoPath: application.photoPath,
      reason: application.reason,
      documents: application.documents as Array<{ path: string; name: string }> | null,
      status: application.status,
      reviewNotes: application.reviewNotes,
      createdAt: application.createdAt.toISOString(),
      reviewedAt: application.reviewedAt?.toISOString() || null,
      reviewedBy: application.reviewedBy,
      assignedCredit: application.pay_it_forward_credits
        ? {
            id: application.pay_it_forward_credits.id,
            amount: Number(application.pay_it_forward_credits.amount),
            createdAt: application.pay_it_forward_credits.createdAt.toISOString(),
          }
        : null,
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Failed to fetch hardship application:", error);
    return NextResponse.json(
      { error: "Failed to fetch application" },
      { status: 500 }
    );
  }
}
