import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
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

    // Get stats in parallel
    const [
      totalAmbassadors,
      activeAmbassadors,
      pendingRegistrations,
      availableCredits,
      totalRevenueResult,
      pendingHardship,
      recentRegistrations,
    ] = await Promise.all([
      // Total ambassador profiles
      prisma.ambassadors.count(),

      // Active ambassadors
      prisma.ambassadors.count({
        where: { status: "ACTIVE" },
      }),

      // Pending registrations
      prisma.ambassador_registrations.count({
        where: { paymentStatus: "PENDING" },
      }),

      // Available Pay It Forward credits
      prisma.pay_it_forward_credits.count({
        where: { status: "AVAILABLE" },
      }),

      // Total revenue from completed registrations
      prisma.ambassador_registrations.aggregate({
        where: { paymentStatus: "COMPLETED" },
        _sum: { totalAmount: true },
      }),

      // Pending hardship applications
      prisma.hardship_applications.count({
        where: { status: "PENDING" },
      }),

      // Recent registrations
      prisma.ambassador_registrations.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { ambassadors: true },
          },
        },
      }),
    ]);

    const formattedRecent = recentRegistrations.map((reg) => ({
      id: reg.id,
      orderNumber: reg.orderNumber,
      createdAt: reg.createdAt.toISOString(),
      totalAmount: Number(reg.totalAmount),
      paymentStatus: reg.paymentStatus,
      memberCount: reg._count.ambassadors,
    }));

    return NextResponse.json({
      totalAmbassadors,
      activeAmbassadors,
      pendingRegistrations,
      payItForwardPool: availableCredits,
      totalRevenue: Number(totalRevenueResult._sum.totalAmount || 0),
      pendingHardship,
      recentRegistrations: formattedRecent,
    });
  } catch (error) {
    console.error("Failed to fetch ambassador stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
