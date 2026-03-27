import { NextRequest, NextResponse } from "next/server";
import { AnalyticsService } from "@/lib/services/analytics-service";
import { prisma } from "@/lib/prisma";
import { validateSearchParams } from "@/lib/validations";
import { analyticsQuerySchema } from "@/lib/validations/schemas";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, analyticsQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { days } = queryValidation.data;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get basic summary
    const summary = await AnalyticsService.getSummary(days);

    // Get visitors over time
    const visitorsOverTime = await prisma.page_views.groupBy({
      by: ["timestamp"],
      where: { timestamp: { gte: startDate } },
      _count: { visitorId: true },
    });

    // Format visitors over time by day
    const visitorsByDay = visitorsOverTime.reduce((acc: Record<string, { visitors: number; pageViews: number }>, pv) => {
      const date = pv.timestamp.toISOString().split("T")[0];
      if (!acc[date]) {
        acc[date] = { visitors: 0, pageViews: 0 };
      }
      acc[date].visitors += 1;
      acc[date].pageViews += 1;
      return acc;
    }, {});

    const formattedVisitorsOverTime = Object.entries(visitorsByDay)
      .map(([date, data]) => ({
        date,
        visitors: data.visitors,
        pageViews: data.pageViews,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Calculate unique visitors
    const uniqueVisitors = await prisma.page_views.groupBy({
      by: ["visitorId"],
      where: { timestamp: { gte: startDate } },
      _count: { _all: true },
    });

    // Calculate bounce rate (sessions with only 1 page view)
    const singlePageSessions = await prisma.visitor_sessions.count({
      where: {
        startedAt: { gte: startDate },
        pageCount: 1,
      },
    });
    const totalSessions = await prisma.visitor_sessions.count({
      where: { startedAt: { gte: startDate } },
    });
    const bounceRate = totalSessions > 0 ? (singlePageSessions / totalSessions) * 100 : 0;

    // Calculate average session duration
    const sessionsWithDuration = await prisma.visitor_sessions.aggregate({
      where: {
        startedAt: { gte: startDate },
        duration: { not: null },
      },
      _avg: { duration: true },
    });
    const avgSessionDuration = sessionsWithDuration._avg.duration || 0;

    const trafficData = {
      visitors: summary.pageViews,
      pageViews: summary.pageViews,
      uniqueVisitors: uniqueVisitors.length,
      bounceRate,
      avgSessionDuration,
      topPages: summary.topPages,
      topCountries: summary.topCountries,
      trafficSources: summary.trafficSources,
      deviceBreakdown: summary.deviceBreakdown,
      visitorsOverTime: formattedVisitorsOverTime,
    };

    return NextResponse.json(trafficData);
  } catch (error) {
    console.error("Traffic analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch traffic analytics" },
      { status: 500 }
    );
  }
}
