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
      prisma.ambassadorProfile.count(),

      // Active ambassadors
      prisma.ambassadorProfile.count({
        where: { status: "ACTIVE" },
      }),

      // Pending registrations
      prisma.ambassadorRegistration.count({
        where: { paymentStatus: "PENDING" },
      }),

      // Available Pay It Forward credits
      prisma.payItForwardCredit.count({
        where: { status: "AVAILABLE" },
      }),

      // Total revenue from completed registrations
      prisma.ambassadorRegistration.aggregate({
        where: { paymentStatus: "COMPLETED" },
        _sum: { totalAmount: true },
      }),

      // Pending hardship applications
      prisma.hardshipApplication.count({
        where: { status: "PENDING" },
      }),

      // Recent registrations
      prisma.ambassadorRegistration.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { members: true },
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
      memberCount: reg._count.members,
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
