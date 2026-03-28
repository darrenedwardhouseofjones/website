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
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin"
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
    const where: Prisma.ambassador_registrationsWhereInput = {};

    if (status && status !== "all") {
      where.paymentStatus = status as Prisma.EnumAmbassadorPaymentStatusFilter;
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { ambassadors: { some: { email: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const [registrations, total] = await Promise.all([
      prisma.ambassador_registrations.findMany({
        where,
        include: {
          ambassador_packages: {
            select: { name: true, slug: true },
          },
          ambassadors: {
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
            select: { ambassadors: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.ambassador_registrations.count({ where }),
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
      package: reg.ambassador_packages,
      members: reg.ambassadors,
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
