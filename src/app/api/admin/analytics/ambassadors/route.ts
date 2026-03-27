import { NextResponse } from "next/server";
import { AnalyticsService } from "@/lib/services/analytics-service";

export async function GET() {
  try {
    const ambassadorAnalytics = await AnalyticsService.getAmbassadorAnalytics();
    return NextResponse.json(ambassadorAnalytics);
  } catch (error) {
    console.error("Ambassador analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ambassador analytics" },
      { status: 500 }
    );
  }
}
