import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateSearchParams } from "@/lib/validations";
import { registrationsQuerySchema } from "@/lib/validations/schemas";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, registrationsQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, status, search } = queryValidation.data;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.AmbassadorRegistrationWhereInput = {};

    if (status && status !== "all") {
      where.paymentStatus = status as Prisma.EnumAmbassadorPaymentStatusFilter;
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { members: { some: { email: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const [registrations, total] = await Promise.all([
      prisma.ambassadorRegistration.findMany({
        where,
        include: {
          package: {
            select: { name: true, slug: true },
          },
          members: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              peaceAmbassadorNumber: true,
              portalSyncStatus: true,
              portalSyncError: true,
            },
            take: 1,
          },
          _count: {
            select: { members: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.ambassadorRegistration.count({ where }),
    ]);

    const formatted = registrations.map((reg) => ({
      id: reg.id,
      orderNumber: reg.orderNumber,
      totalAmount: Number(reg.totalAmount),
      currency: reg.currency,
      paymentStatus: reg.paymentStatus,
      paymentMethod: reg.paymentMethod,
      payItForwardQty: reg.payItForwardQty,
      createdAt: reg.createdAt.toISOString(),
      paidAt: reg.paidAt?.toISOString() || null,
      package: reg.package,
      members: reg.members,
      _count: reg._count,
    }));

    return NextResponse.json({
      registrations: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch registrations:", error);
    return NextResponse.json(
      { error: "Failed to fetch registrations" },
      { status: 500 }
    );
  }
}
