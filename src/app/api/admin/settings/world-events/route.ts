import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Default settings
const DEFAULT_SETTINGS = {
  rssFeedUrl: process.env.WORLD_EVENTS_RSS_URL || "https://reliefweb.int/updates/rss.xml",
  rssEnabled: process.env.WORLD_EVENTS_ENABLED !== "false",
  rssRefreshInterval: parseInt(process.env.WORLD_EVENTS_REFRESH_INTERVAL || "30", 10),
  rssMaxItems: parseInt(process.env.WORLD_EVENTS_MAX_ITEMS || "50", 10),
};

// GET - Fetch world events settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // For now, return environment-based settings
    // In the future, these could be stored in database
    return NextResponse.json(DEFAULT_SETTINGS);
  } catch (error) {
    console.error("Error fetching world events settings:", error);
    return NextResponse.json(DEFAULT_SETTINGS);
  }
}

// PUT - Update world events settings (placeholder for future database storage)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // For now, settings are controlled via environment variables
    // This endpoint is a placeholder for future database-based settings
    const body = await request.json();

    // Just acknowledge the request - settings are actually controlled via .env
    return NextResponse.json({
      success: true,
      message: "Settings are configured via environment variables. Update WORLD_EVENTS_RSS_URL, WORLD_EVENTS_ENABLED, WORLD_EVENTS_REFRESH_INTERVAL, and WORLD_EVENTS_MAX_ITEMS in your .env file.",
      envVars: {
        WORLD_EVENTS_RSS_URL: "RSS feed URL",
        WORLD_EVENTS_ENABLED: "Enable/disable feed (true/false)",
        WORLD_EVENTS_REFRESH_INTERVAL: "Refresh interval in minutes",
        WORLD_EVENTS_MAX_ITEMS: "Maximum items to display",
      },
    });
  } catch (error) {
    console.error("Error updating world events settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
