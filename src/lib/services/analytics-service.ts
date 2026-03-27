import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

// ============================================
// Types
// ============================================

export interface PageViewData {
  path: string;
  title?: string;
  visitorId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  country?: string;
  city?: string;
  duration?: number;
}

export interface DocumentEventData {
  documentId: string;
  eventType: "VIEW" | "DOWNLOAD" | "PREVIEW";
  visitorId?: string;
  ipAddress?: string;
  country?: string;
}

export interface TopPage {
  path: string;
  title: string | null;
  views: number;
  percentage: number;
  uniqueVisitors: number;
  bounceRate: number | null;
  avgDuration: number | null;
}

export interface TopCountry {
  countryCode: string;
  countryName: string;
  visitors: number;
  percentage: number;
}

export interface TopDocument {
  documentId: string;
  documentTitle: string | null;
  views: number;
  downloads: number;
}

export interface DeviceBreakdown {
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface TrafficSources {
  direct: number;
  google: number;
  social: number;
  referral: number;
}

export interface AnalyticsSummary {
  visitors: number;
  pageViews: number;
  documentViews: number;
  documentDownloads: number;
  newRegistrations: number;
  contactSubmissions: number;
  topPages: TopPage[];
  topCountries: TopCountry[];
  topDocuments: TopDocument[];
  deviceBreakdown: DeviceBreakdown;
  trafficSources: TrafficSources
}

export interface AmbassadorAnalytics {
  overview: {
    total: number;
    active: number;
    newThisMonth: number;
    pendingRegistrations: number;
    growthRate: number;
  };
  byCountry: TopCountry[];
  byPackage: Array<{
    packageId: string;
    packageName: string;
    count: number;
    percentage: number;
    revenue: number;
  }>;
  payItForward: {
    poolSize: number;
    available: number;
    reserved: number;
    used: number;
    totalSponsored: number;
    waitlistSize: number;
    sponsorRate: number;
    hardship: {
      pending: number;
      approved: number;
      denied: number;
      approvalRate: number;
    };
  };
  revenue: {
    total: number;
    thisMonth: number;
    lastMonth: number;
    averageOrderValue: number;
    byPackage: Array<{
      packageName: string;
      revenue: number;
      percentage: number;
    }>;
  };
  registrationsOverTime: Array<{
    date: string;
    count: number;
  }>;
}

// ============================================
// Analytics Service
// ============================================

export class AnalyticsService {
  /**
   * Track a page view
   */
  static async trackPageView(data: PageViewData): Promise<void> {
    // Create page view record
    await prisma.page_views.create({
      data: {
        id: crypto.randomUUID(),
        path: data.path,
        title: data.title,
        visitorId: data.visitorId,
        sessionId: data.sessionId,
        ipAddress: this.anonymizeIp(data.ipAddress),
        userAgent: data.userAgent,
        referrer: data.referrer,
        country: data.country,
        city: data.city,
        duration: data.duration,
      },
    });

    // Update daily stats (async)
    this.incrementDailyStat("PAGE_VIEWS", data.path).catch(console.error);
    if (data.country) {
      this.incrementCountryStat(data.country, data.country).catch(console.error);
    }
  }

  /**
   * Track document event
   */
  static async trackDocumentEvent(data: DocumentEventData): Promise<void> {
    await prisma.document_stats.create({
      data: {
        id: crypto.randomUUID(),
        documentId: data.documentId,
        eventType: data.eventType,
        visitorId: data.visitorId,
        ipAddress: this.anonymizeIp(data.ipAddress),
        country: data.country,
      },
    });

    // Update daily stats
    const statType = data.eventType === "VIEW" ? "DOCUMENT_VIEWS" : "DOCUMENT_DOWNLOADS";
    this.incrementDailyStat(statType, data.documentId).catch(console.error);
  }

  /**
   * Get analytics summary for a date range
   */
  static async getSummary(days: number = 30): Promise<AnalyticsSummary> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Run queries one at a time to identify which one fails
    let pageViews = 0;
    let uniqueVisitorsCount = 0;
    let documentViews = 0;
    let documentDownloads = 0;
    let newRegistrations = 0;
    let contactSubmissions = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let topPagesRaw: any[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let topCountriesRaw: any[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let topDocumentsRaw: any[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let deviceBreakdownRaw: any[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let trafficSourcesRaw: any[] = [];

    try {
      pageViews = await prisma.page_views.count({
        where: { timestamp: { gte: startDate } },
      });
    } catch (e) { console.error("pageView.count failed:", e); }

    try {
      const uniqueVisitorsResult = await prisma.page_views.groupBy({
        by: ["visitorId"],
        where: { timestamp: { gte: startDate } },
        _count: { _all: true },
      });
      uniqueVisitorsCount = uniqueVisitorsResult.length;
    } catch (e) { console.error("pageView.groupBy uniqueVisitors failed:", e); }

    try {
      documentViews = await prisma.document_stats.count({
        where: {
          eventType: "VIEW",
          timestamp: { gte: startDate },
        },
      });
    } catch (e) { console.error("documentStat.count views failed:", e); }

    try {
      documentDownloads = await prisma.document_stats.count({
        where: {
          eventType: "DOWNLOAD",
          timestamp: { gte: startDate },
        },
      });
    } catch (e) { console.error("documentStat.count downloads failed:", e); }

    try {
      newRegistrations = await prisma.ambassadors.count({
        where: { createdAt: { gte: startDate } },
      });
    } catch (e) { console.error("ambassador.count failed:", e); }

    try {
      contactSubmissions = await prisma.contactSubmission.count({
        where: { createdAt: { gte: startDate } },
      });
    } catch (e) { console.error("contactSubmission.count failed:", e); }

    try {
      topPagesRaw = await prisma.page_views.groupBy({
        by: ["path", "title"],
        where: { timestamp: { gte: startDate } },
        _count: { id: true },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any;
    } catch (e) { console.error("pageView.groupBy topPages failed:", e); }

    try {
      topCountriesRaw = await prisma.page_views.groupBy({
        by: ["country"],
        where: {
          timestamp: { gte: startDate },
          country: { not: null },
        },
        _count: { visitorId: true },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any;
    } catch (e) { console.error("pageView.groupBy countries failed:", e); }

    try {
      topDocumentsRaw = await prisma.document_stats.groupBy({
        by: ["documentId", "eventType"],
        where: { timestamp: { gte: startDate } },
        _count: { id: true },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any;
    } catch (e) { console.error("documentStat.groupBy failed:", e); }

    try {
      deviceBreakdownRaw = await prisma.visitor_sessions.groupBy({
        by: ["device"],
        where: { startedAt: { gte: startDate } },
        _count: { id: true },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any;
    } catch (e) { console.error("visitorSession.groupBy device failed:", e); }

    try {
      trafficSourcesRaw = await prisma.visitor_sessions.groupBy({
        by: ["referrer"],
        where: { startedAt: { gte: startDate } },
        _count: { id: true },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any;
    } catch (e) { console.error("visitorSession.groupBy referrer failed:", e); }

    // Get unique visitor count
    const uniqueVisitorCount = uniqueVisitorsCount;

    // Format top pages
    const formattedTopPages = topPagesRaw
      .sort((a, b) => (b._count?.id || 0) - (a._count?.id || 0))
      .slice(0, 10)
      .map((page) => {
        const views = page._count?.id || 0
        return {
          path: page.path,
          title: page.title || page.path,
          views,
          percentage: pageViews > 0 ? (views / pageViews) * 100 : 0,
          uniqueVisitors: 0,
          bounceRate: null,
          avgDuration: null,
        }
      })

    // Format top countries
    const formattedTopCountries = topCountriesRaw
      .filter((c) => c.country)
      .map((c) => {
        const visitors = c._count?.visitorId || 0
        return {
          countryCode: c.country!,
          countryName: this.getCountryName(c.country!),
          visitors,
          percentage: uniqueVisitorCount > 0 ? (visitors / uniqueVisitorCount) * 100 : 0,
        }
      })
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 10);

    // Calculate traffic sources
    const trafficSourceData: TrafficSources = {
      direct: trafficSourcesRaw
        .filter((s) => !s.referrer)
        .reduce((sum, s) => sum + (s._count?.id || 0), 0),
      google: trafficSourcesRaw
        .filter((s) => s.referrer?.includes("google"))
        .reduce((sum, s) => sum + (s._count?.id || 0), 0),
      social: trafficSourcesRaw
        .filter((s) =>
          s.referrer?.includes("facebook") ||
          s.referrer?.includes("twitter") ||
          s.referrer?.includes("linkedin") ||
          s.referrer?.includes("instagram")
        )
        .reduce((sum, s) => sum + (s._count?.id || 0), 0),
      referral: trafficSourcesRaw
        .filter((s) =>
          s.referrer &&
          !s.referrer.includes("google") &&
          !s.referrer.includes("facebook") &&
          !s.referrer.includes("twitter") &&
          !s.referrer.includes("linkedin") &&
          !s.referrer.includes("instagram")
        )
        .reduce((sum, s) => sum + (s._count?.id || 0), 0),
    };

    // Device breakdown
    const deviceData: DeviceBreakdown = {
      desktop: deviceBreakdownRaw
        .filter((d) => d.device === "desktop")
        .reduce((sum, d) => sum + (d._count?.id || 0), 0),
      mobile: deviceBreakdownRaw
        .filter((d) => d.device === "mobile")
        .reduce((sum, d) => sum + (d._count?.id || 0), 0),
      tablet: deviceBreakdownRaw
        .filter((d) => d.device === "tablet")
        .reduce((sum, d) => sum + (d._count?.id || 0), 0),
    };

    return {
      visitors: uniqueVisitorCount,
      pageViews,
      documentViews,
      documentDownloads,
      newRegistrations,
      contactSubmissions,
      topPages: formattedTopPages,
      topCountries: formattedTopCountries,
      topDocuments: [], // Would need to join with documents
      deviceBreakdown: deviceData,
      trafficSources: trafficSourceData,
    };
  }

  /**
   * Get ambassador analytics
   */
  static async getAmbassadorAnalytics(): Promise<AmbassadorAnalytics> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // Overview stats
    const [
      totalAmbassadors,
      activeAmbassadors,
      newThisMonth,
      pendingRegistrations,
      lastMonthNew,
      totalRevenue,
      thisMonthRevenue,
      pifPool,
      hardshipStats,
    ] = await Promise.all([
      // Total ambassadors
      prisma.ambassadors.count(),
      // Active ambassadors
      prisma.ambassadors.count({ where: { status: "ACTIVE" } }),
      // New this month
      prisma.ambassadors.count({
        where: { createdAt: { gte: startOfMonth } },
      }),
      // Pending registrations
      prisma.ambassador_registrations.count({
        where: { paymentStatus: "PENDING" },
      }),
      // Last month new
      prisma.ambassadors.count({
        where: { createdAt: { gte: startOfLastMonth, lt: startOfMonth } },
      }),
      // Total revenue
      prisma.ambassador_registrations.aggregate({
        where: { paymentStatus: "COMPLETED" },
        _sum: { totalAmount: true },
      }),
      // This month revenue
      prisma.ambassador_registrations.aggregate({
        where: {
          paymentStatus: "COMPLETED",
          createdAt: { gte: startOfMonth },
        },
        _sum: { totalAmount: true },
      }),
      // PIF Pool
      prisma.pay_it_forward_credits.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
      // Hardship stats
      prisma.hardship_applications.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
    ]);

    // Calculate growth rate
    const growthRate = lastMonthNew > 0 ? ((newThisMonth - lastMonthNew) / lastMonthNew) * 100 : 0;

    // Get ambassadors by country
    const byCountryRaw = await prisma.ambassadors.groupBy({
      by: ["country"],
      _count: { id: true },
    })

    const byCountry = byCountryRaw
      .filter((a) => a.country)
      .map((a) => {
        const count = a._count?.id || 0
        return {
          countryCode: a.country || "Unknown",
          countryName: this.getCountryName(a.country || "Unknown"),
          visitors: count,
          percentage: totalAmbassadors > 0 ? (count / totalAmbassadors) * 100 : 0,
        }
      })
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 10)

    // Get by package (from registrations, not ambassadors)
    const byPackageRaw = await prisma.ambassador_registrations.groupBy({
      by: ["packageId"],
      where: { paymentStatus: "COMPLETED" },
      _count: { id: true },
    })

    const packages = await prisma.ambassador_packages.findMany({
      select: { id: true, name: true, price: true },
    })

    const totalRegistrationsForPackage = byPackageRaw.reduce((sum, p) => sum + (p._count?.id || 0), 0)

    const byPackage = byPackageRaw.map((p) => {
      const pkg = packages.find((pkg) => pkg.id === p.packageId)
      const count = p._count?.id || 0
      return {
        packageId: p.packageId,
        packageName: pkg?.name || "Unknown",
        count,
        percentage: totalRegistrationsForPackage > 0 ? (count / totalRegistrationsForPackage) * 100 : 0,
        revenue: pkg ? Number(pkg.price) * count : 0,
      }
    })

    // Format PIF stats
    const pifStats = {
      poolSize: pifPool.reduce((sum, p) => sum + (p._count?.id || 0), 0),
      available: pifPool.find((p) => p.status === "AVAILABLE")?._count?.id || 0,
      reserved: pifPool.find((p) => p.status === "RESERVED")?._count?.id || 0,
      used: pifPool.find((p) => p.status === "USED")?._count?.id || 0,
      totalSponsored: hardshipStats.find((h) => h.status === "COMPLETED")?._count?.id || 0,
      waitlistSize: 0,
      sponsorRate: 0,
      hardship: {
        pending: hardshipStats.find((h) => h.status === "PENDING")?._count?.id || 0,
        approved: hardshipStats.find((h) => h.status === "COMPLETED")?._count?.id || 0,
        denied: hardshipStats.find((h) => h.status === "DECLINED")?._count?.id || 0,
        approvalRate: 0,
      },
    }

    // Calculate sponsor rate
    const totalRegistrations = await prisma.ambassador_registrations.count()
    const sponsoredRegistrations = await prisma.ambassador_registrations.count({
      where: { payItForwardAmt: { gt: 0 } },
    })
    pifStats.sponsorRate = totalRegistrations > 0
      ? (sponsoredRegistrations / totalRegistrations) * 100
      : 0

    // Calculate hardship approval rate
    const totalHardship = pifStats.hardship.pending + pifStats.hardship.approved + pifStats.hardship.denied
    pifStats.hardship.approvalRate = totalHardship > 0
      ? (pifStats.hardship.approved / totalHardship) * 100
      : 0

    // Revenue stats
    const lastMonthRevenue = await prisma.ambassador_registrations.aggregate({
      where: {
        paymentStatus: "COMPLETED",
        createdAt: { gte: startOfLastMonth, lt: startOfMonth },
      },
      _sum: { totalAmount: true },
    })

    const totalRevenueAmount = Number(totalRevenue._sum.totalAmount || 0)

    const revenue = {
      total: totalRevenueAmount,
      thisMonth: Number(thisMonthRevenue._sum.totalAmount || 0),
      lastMonth: Number(lastMonthRevenue._sum.totalAmount || 0),
      averageOrderValue: totalAmbassadors > 0
        ? totalRevenueAmount / totalAmbassadors
        : 0,
      byPackage: byPackage.map((p) => ({
        packageName: p.packageName,
        revenue: p.revenue,
        percentage: totalRevenueAmount > 0 ? (p.revenue / totalRevenueAmount) * 100 : 0,
      })),
    }

    // Registrations over time (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const registrationsOverTimeRaw = await prisma.ambassadors.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
    })

    const registrationsOverTime = registrationsOverTimeRaw.map((r) => ({
      date: r.createdAt.toISOString().split("T")[0],
      count: r._count?.id || 0,
    }))

    return {
      overview: {
        total: totalAmbassadors,
        active: activeAmbassadors,
        newThisMonth,
        pendingRegistrations,
        growthRate,
      },
      byCountry,
      byPackage,
      payItForward: pifStats,
      revenue,
      registrationsOverTime,
    }
  }

  /**
   * Increment daily stat
   */
  private static async incrementDailyStat(type: string, metadata?: string): Promise<void> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    await prisma.daily_stats.upsert({
      where: {
        date_type: {
          date: today,
          type: type as any,
        },
      },
      create: {
        id: crypto.randomUUID(),
        date: today,
        type: type as any,
        count: 1,
      },
      update: {
        count: { increment: 1 },
      },
    })
  }

  /**
   * Increment country stat
   */
  private static async incrementCountryStat(countryCode: string, countryName: string): Promise<void> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    await prisma.country_stats.upsert({
      where: {
        countryCode_date: {
          countryCode,
          date: today,
        },
      },
      create: {
        id: crypto.randomUUID(),
        countryCode,
        countryName,
        date: today,
        visitors: 1,
        pageViews: 1,
      },
      update: {
        visitors: { increment: 1 },
        pageViews: { increment: 1 },
      },
    })
  }

  /**
   * Anonymize IP address (privacy)
   */
  private static anonymizeIp(ip: string | undefined | null): string | null {
    if (!ip) return null

    // Remove last octet for IPv4
    const parts = ip.split(".")
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`
    }

    // For IPv6, remove last segments
    if (ip.includes(":")) {
      const v6Parts = ip.split(":")
      if (v6Parts.length >= 3) {
        return v6Parts.slice(0, 3).join(":") + "::0:0"
      }
    }
    return ip
  }

  /**
   * Get country name from code
   */
  private static getCountryName(code: string): string {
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
      CZ: "Czech Republic",
      RO: "Romania",
      HU: "Hungary",
      GR: "Greece",
      SK: "Slovakia",
      BG: "Bulgaria",
      HR: "Croatia",
      SI: "Slovenia",
      EE: "Estonia",
      LV: "Latvia",
      LT: "Lithuania",
      MT: "Malta",
      CY: "Cyprus",
      LU: "Luxembourg",
      IS: "Iceland",
      LI: "Liechtenstein",
      MC: "Monaco",
      SM: "San Marino",
      VA: "Vatican City",
      AD: "Andorra",
    }
    return countries[code] || code
  }
}
