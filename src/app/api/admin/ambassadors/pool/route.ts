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
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get counts by status
    const [available, reserved, used] = await Promise.all([
      prisma.pay_it_forward_credits.count({ where: { status: "AVAILABLE" } }),
      prisma.pay_it_forward_credits.count({ where: { status: "RESERVED" } }),
      prisma.pay_it_forward_credits.count({ where: { status: "USED" } }),
    ]);

    // Get totals
    const totalDonated = await prisma.pay_it_forward_credits.aggregate({
      _sum: { amount: true },
    });

    const totalUsed = await prisma.pay_it_forward_credits.aggregate({
      where: { status: "USED" },
      _sum: { amount: true },
    });

    // Get recent credits
    const recentCredits = await prisma.pay_it_forward_credits.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        ambassador_registrations: {
          select: { orderNumber: true },
        },
        ambassador_packages: {
          select: { id: true, name: true },
        },
        ambassadors: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    const formattedCredits = recentCredits.map((credit) => ({
      id: credit.id,
      amount: Number(credit.amount),
      status: credit.status,
      createdAt: credit.createdAt.toISOString(),
      usedAt: credit.usedAt?.toISOString() || null,
      registration: credit.ambassador_registrations,
      package: credit.ambassador_packages,
      usedBy: credit.ambassadors,
    }));

    // Get breakdown by package
    const creditsByPackage = await prisma.pay_it_forward_credits.groupBy({
      by: ["packageId", "status"],
      _count: { id: true },
      _sum: { amount: true },
    });

    // Get package details
    const packages = await prisma.ambassador_packages.findMany({
      where: { isActive: true },
      select: { id: true, name: true, price: true },
    });

    const packageMap = packages.reduce((acc, pkg) => {
      acc[pkg.id] = pkg;
      return acc;
    }, {} as Record<string, { id: string; name: string; price: number }>);

    // Format package breakdown
    const byPackage: Record<string, { name: string; available: number; reserved: number; used: number; total: number }> = {};

    for (const item of creditsByPackage) {
      const pkg = packageMap[item.packageId];
      if (!pkg) continue;

      if (!byPackage[item.packageId]) {
        byPackage[item.packageId] = {
          name: pkg.name,
          available: 0,
          reserved: 0,
          used: 0,
          total: 0,
        };
      }

      byPackage[item.packageId][item.status.toLowerCase() as "available" | "reserved" | "used"] = item._count.id;
      byPackage[item.packageId].total += item._count.id;
    }

    return NextResponse.json({
      available,
      reserved,
      used,
      totalDonated: Number(totalDonated._sum.amount || 0),
      totalUsed: Number(totalUsed._sum.amount || 0),
      recentCredits: formattedCredits,
      byPackage,
    });
  } catch (error) {
    console.error("Failed to fetch pool stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch pool stats" },
      { status: 500 }
    );
  }
}
