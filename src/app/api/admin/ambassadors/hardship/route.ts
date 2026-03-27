import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateSearchParams } from "@/lib/validations";
import { adminHardshipQuerySchema } from "@/lib/validations/schemas";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, adminHardshipQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { status, search } = queryValidation.data;

    const where: Prisma.hardship_applicationsWhereInput = {};

    if (status && status !== "all") {
      where.status = status as Prisma.EnumHardshipStatusFilter;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const applications = await prisma.hardship_applications.findMany({
      where,
      orderBy: [
        { status: "asc" }, // PENDING first
        { createdAt: "desc" },
      ],
    });

    const formatted = applications.map((app) => ({
      id: app.id,
      applicationNumber: app.applicationNumber,
      firstName: app.firstName,
      lastName: app.lastName,
      email: app.email,
      dateOfBirth: app.dateOfBirth.toISOString(),
      country: app.country,
      photoUrl: app.photoUrl,
      reason: app.reason,
      status: app.status,
      createdAt: app.createdAt.toISOString(),
      reviewedAt: app.reviewedAt?.toISOString() || null,
      reviewedBy: app.reviewedBy,
    }));

    return NextResponse.json({ applications: formatted });
  } catch (error) {
    console.error("Failed to fetch hardship applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}
