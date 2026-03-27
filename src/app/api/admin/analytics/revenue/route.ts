import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const _startOfYear = new Date(now.getFullYear(), 0, 1);

    // Get total revenue
    const totalRevenue = await prisma.ambassador_registrations.aggregate({
      where: { paymentStatus: "COMPLETED" },
      _sum: { totalAmount: true },
      _count: { id: true },
    });

    // Get this month's revenue
    const thisMonthRevenue = await prisma.ambassador_registrations.aggregate({
      where: {
        paymentStatus: "COMPLETED",
        createdAt: { gte: startOfMonth },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    });

    // Get last month's revenue
    const lastMonthRevenue = await prisma.ambassador_registrations.aggregate({
      where: {
        paymentStatus: "COMPLETED",
        createdAt: { gte: startOfLastMonth, lt: startOfMonth },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    });

    // Calculate monthly growth
    const monthlyGrowth = lastMonthRevenue._sum.totalAmount
      ? ((thisMonthRevenue._sum.totalAmount || 0) - (lastMonthRevenue._sum.totalAmount || 0)) /
        (lastMonthRevenue._sum.totalAmount || 1) * 100
      : 0;

    // Average order value
    const averageOrderValue = totalRevenue._count.id > 0
      ? (totalRevenue._sum.totalAmount || 0) / totalRevenue._count.id
      : 0;

    // Monthly revenue for the past 12 months
    const monthlyData: Array<{ month: string; revenue: number; transactions: number }> = [];
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const monthRevenue = await prisma.ambassador_registrations.aggregate({
        where: {
          paymentStatus: "COMPLETED",
          createdAt: { gte: monthStart, lt: monthEnd },
        },
        _sum: { totalAmount: true },
        _count: { id: true },
      });

      monthlyData.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
        revenue: monthRevenue._sum.totalAmount || 0,
        transactions: monthRevenue._count.id,
      });
    }

    // Revenue by package
    const byPackageRaw = await prisma.ambassador_registrations.groupBy({
      by: ["packageId"],
      where: { paymentStatus: "COMPLETED" },
      _sum: { totalAmount: true },
      _count: { id: true },
    });

    const packages = await prisma.ambassador_packages.findMany({
      select: { id: true, name: true },
    });

    const totalRev = totalRevenue._sum.totalAmount || 0;
    const byPackage = byPackageRaw.map((p) => {
      const pkg = packages.find((pkg) => pkg.id === p.packageId);
      const revenue = p._sum.totalAmount || 0;
      return {
        packageName: pkg?.name || "Unknown",
        revenue,
        count: p._count.id,
        percentage: totalRev > 0 ? (revenue / totalRev) * 100 : 0,
      };
    });

    // Revenue by country - get ambassadors with their registration info
    const ambassadorsWithRegistration = await prisma.ambassadors.findMany({
      where: {
        ambassador_registrations: { paymentStatus: "COMPLETED" },
      },
      select: {
        country: true,
        ambassador_registrations: {
          select: { totalAmount: true },
        },
      },
    });

    const countryRevenueMap = new Map<string, { revenue: number; count: number }>();
    ambassadorsWithRegistration.forEach((ambassador) => {
      if (ambassador.country && ambassador.ambassador_registrations) {
        const existing = countryRevenueMap.get(ambassador.country) || { revenue: 0, count: 0 };
        existing.revenue += ambassador.ambassador_registrations.totalAmount;
        existing.count += 1;
        countryRevenueMap.set(ambassador.country, existing);
      }
    });

    const byCountry = Array.from(countryRevenueMap.entries())
      .map(([country, data]) => ({
        countryName: getCountryName(country),
        revenue: data.revenue,
        count: data.count,
        percentage: totalRev > 0 ? (data.revenue / totalRev) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // MRR calculation (simplified - based on last 3 months average)
    const last3Months = monthlyData.slice(-3);
    const avgLast3Months = last3Months.reduce((sum, m) => sum + m.revenue, 0) / 3;
    const currentMRR = avgLast3Months;
    const projectedMRR = currentMRR * (1 + monthlyGrowth / 100);
    const churnRate = 2.5; // Placeholder - would need actual subscription data

    const revenueData = {
      overview: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        thisMonth: thisMonthRevenue._sum.totalAmount || 0,
        lastMonth: lastMonthRevenue._sum.totalAmount || 0,
        monthlyGrowth,
        averageOrderValue,
        totalTransactions: totalRevenue._count.id,
      },
      monthlyRevenue: monthlyData,
      byPackage,
      byCountry,
      mrr: {
        current: currentMRR,
        projected: projectedMRR,
        churnRate,
      },
    };

    return NextResponse.json(revenueData);
  } catch (error) {
    console.error("Revenue analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch revenue analytics" },
      { status: 500 }
    );
  }
}

function getCountryName(code: string): string {
  const countries: Record<string, string> = {
    US: "United States",
    GB: "United Kingdom",
    CA: "Canada",
    AU: "Australia",
    NZ: "New Zealand",
    DE: "Germany",
    FR: "France",
    ES: "Spain",
    IT: "Italy",
    NL: "Netherlands",
    SE: "Sweden",
    NO: "Norway",
    DK: "Denmark",
    FI: "Finland",
    CH: "Switzerland",
    AT: "Austria",
    BE: "Belgium",
    IE: "Ireland",
    PT: "Portugal",
    PL: "Poland",
  };
  return countries[code] || code;
}
