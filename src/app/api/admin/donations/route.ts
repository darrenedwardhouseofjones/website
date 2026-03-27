import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateSearchParams } from "@/lib/validations";
import { adminDonationsQuerySchema } from "@/lib/validations/schemas";
import type { Prisma } from "@/generated/prisma/client";

// GET /api/admin/donations - List all donations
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
    const queryValidation = validateSearchParams(searchParams, adminDonationsQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, status, paymentMethod, search, startDate, endDate } = queryValidation.data;

    const where: Prisma.SiteDonationWhereInput = {};

    if (status) {
      where.status = status as Prisma.EnumDonationStatusFilter;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod as Prisma.EnumPaymentMethodFilter;
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ];
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [donations, total] = await Promise.all([
      prisma.siteDonation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.siteDonation.count({ where }),
    ]);

    // Get stats
    const stats = await prisma.siteDonation.aggregate({
      where: { status: "SUCCEEDED" },
      _sum: { amount: true },
      _count: true,
    });

    const monthlyStats = await prisma.siteDonation.aggregate({
      where: {
        status: "SUCCEEDED",
        createdAt: {
          gte: new Date(new Date().setDate(1)), // First day of current month
        },
      },
      _sum: { amount: true },
      _count: true,
    });

    const recurringCount = await prisma.siteDonation.count({
      where: {
        status: "SUCCEEDED",
        donationType: { in: ["MONTHLY", "YEARLY"] },
      },
    });

    return NextResponse.json({
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        totalRaised: stats._sum.amount || 0,
        totalDonors: stats._count,
        monthlyRaised: monthlyStats._sum.amount || 0,
        monthlyDonors: monthlyStats._count,
        recurringDonors: recurringCount,
      },
    });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json(
      { error: "Failed to fetch donations" },
      { status: 500 }
    );
  }
}
