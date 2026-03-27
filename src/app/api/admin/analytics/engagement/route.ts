import { NextRequest, NextResponse } from "next/server";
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

    // Get session stats
    const sessions = await prisma.visitor_sessions.findMany({
      where: { startedAt: { gte: startDate } },
      select: {
        duration: true,
        pageCount: true,
        device: true,
        browser: true,
        startedAt: true,
      },
    });

    const totalSessions = sessions.length;
    const avgSessionDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / (totalSessions || 1);
    const pagesPerSession = sessions.reduce((sum, s) => sum + s.pageCount, 0) / (totalSessions || 1);

    // Bounce rate (1 page sessions)
    const bounceSessions = sessions.filter((s) => s.pageCount === 1).length;
    const bounceRate = totalSessions > 0 ? (bounceSessions / totalSessions) * 100 : 0;

    // Document stats
    const documentViews = await prisma.document_stats.count({
      where: {
        eventType: "VIEW",
        timestamp: { gte: startDate },
      },
    });

    const documentDownloads = await prisma.document_stats.count({
      where: {
        eventType: "DOWNLOAD",
        timestamp: { gte: startDate },
      },
    });

    // Sessions over time
    const sessionsByDay = sessions.reduce((acc: Record<string, number>, session) => {
      const date = session.startedAt.toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const sessionsOverTime = Object.entries(sessionsByDay)
      .map(([date, count]) => ({
        date,
        sessions: count,
        avgDuration: avgSessionDuration,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top documents
    const topDocumentsRaw = await prisma.document_stats.groupBy({
      by: ["documentId", "eventType"],
      where: { timestamp: { gte: startDate } },
      _count: { id: true },
    });

    const documentIds = [...new Set(topDocumentsRaw.map((d) => d.documentId))];
    const documents = await prisma.resources.findMany({
      where: { id: { in: documentIds } },
      select: { id: true, title: true },
    });

    const documentMap = new Map(documents.map((d) => [d.id, d.title]));

    const topDocumentsMap = new Map<string, { views: number; downloads: number }>();
    topDocumentsRaw.forEach((d) => {
      const existing = topDocumentsMap.get(d.documentId) || { views: 0, downloads: 0 };
      if (d.eventType === "VIEW") existing.views += d._count.id;
      if (d.eventType === "DOWNLOAD") existing.downloads += d._count.id;
      topDocumentsMap.set(d.documentId, existing);
    });

    const topDocuments = Array.from(topDocumentsMap.entries())
      .map(([documentId, stats]) => ({
        documentId,
        documentTitle: documentMap.get(documentId) || null,
        views: stats.views,
        downloads: stats.downloads,
      }))
      .sort((a, b) => (b.views + b.downloads) - (a.views + a.downloads))
      .slice(0, 10);

    // Device breakdown
    const deviceBreakdown = sessions.reduce(
      (acc, s) => {
        if (s.device === "desktop") acc.desktop++;
        else if (s.device === "mobile") acc.mobile++;
        else if (s.device === "tablet") acc.tablet++;
        return acc;
      },
      { desktop: 0, mobile: 0, tablet: 0 }
    );

    // Browser breakdown
    const browserCounts = sessions.reduce((acc: Record<string, number>, s) => {
      if (s.browser) {
        acc[s.browser] = (acc[s.browser] || 0) + 1;
      }
      return acc;
    }, {});

    const browserBreakdown = Object.entries(browserCounts)
      .map(([browser, count]) => ({
        browser,
        count,
        percentage: totalSessions > 0 ? (count / totalSessions) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Page depth distribution
    const pageCountDistribution = sessions.reduce((acc: Record<string, number>, s) => {
      const pages = s.pageCount;
      let bucket: string;
      if (pages === 1) bucket = "1 page";
      else if (pages === 2) bucket = "2 pages";
      else if (pages >= 3 && pages <= 4) bucket = "3-4 pages";
      else if (pages >= 5 && pages <= 9) bucket = "5-9 pages";
      else bucket = "10+ pages";

      acc[bucket] = (acc[bucket] || 0) + 1;
      return acc;
    }, {});

    const pageDepthOrder = ["1 page", "2 pages", "3-4 pages", "5-9 pages", "10+ pages"];
    const pageDepth = pageDepthOrder
      .filter((key) => pageCountDistribution[key])
      .map((pages) => ({
        pages,
        sessions: pageCountDistribution[pages],
        percentage: totalSessions > 0 ? (pageCountDistribution[pages] / totalSessions) * 100 : 0,
      }));

    const engagementData = {
      overview: {
        totalSessions,
        avgSessionDuration,
        bounceRate,
        pagesPerSession,
        documentViews,
        documentDownloads,
      },
      sessionsOverTime,
      topDocuments,
      deviceBreakdown,
      browserBreakdown,
      pageDepth,
    };

    return NextResponse.json(engagementData);
  } catch (error) {
    console.error("Engagement analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch engagement analytics" },
      { status: 500 }
    );
  }
}
