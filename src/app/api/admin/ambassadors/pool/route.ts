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

    // Get counts by status
    const [available, reserved, used] = await Promise.all([
      prisma.payItForwardCredit.count({ where: { status: "AVAILABLE" } }),
      prisma.payItForwardCredit.count({ where: { status: "RESERVED" } }),
      prisma.payItForwardCredit.count({ where: { status: "USED" } }),
    ]);

    // Get totals
    const totalDonated = await prisma.payItForwardCredit.aggregate({
      _sum: { amount: true },
    });

    const totalUsed = await prisma.payItForwardCredit.aggregate({
      where: { status: "USED" },
      _sum: { amount: true },
    });

    // Get recent credits
    const recentCredits = await prisma.payItForwardCredit.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        registration: {
          select: { orderNumber: true },
        },
        usedBy: {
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
      registration: credit.registration,
      usedBy: credit.usedBy,
    }));

    return NextResponse.json({
      available,
      reserved,
      used,
      totalDonated: Number(totalDonated._sum.amount || 0),
      totalUsed: Number(totalUsed._sum.amount || 0),
      recentCredits: formattedCredits,
    });
  } catch (error) {
    console.error("Failed to fetch pool stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch pool stats" },
      { status: 500 }
    );
  }
}
