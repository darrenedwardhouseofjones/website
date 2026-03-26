import { NextResponse } from "next/server";

interface RSSItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  guid: string;
  source?: string;
}

interface WorldEvent {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  category?: string;
  country?: string;
}

// Parse RSS XML using string manipulation (no external dependencies)
function parseRSS(xml: string): RSSItem[] {
  const items: RSSItem[] = [];

  // Extract items using string matching
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemContent = match[1];

    const getText = (tag: string): string => {
      // Try CDATA first
      const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i");
      const cdataMatch = itemContent.match(cdataRegex);
      if (cdataMatch) return cdataMatch[1].trim();

      // Try regular content
      const regularRegex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
      const regularMatch = itemContent.match(regularRegex);
      return regularMatch ? regularMatch[1].trim() : "";
    };

    const title = getText("title");
    const link = getText("link");
    const description = getText("description");
    const pubDate = getText("pubDate");
    const guid = getText("guid") || link;

    // Clean up description - remove HTML tags
    const cleanDescription = description
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 300);

    if (title && link) {
      items.push({
        title,
        link,
        description: cleanDescription,
        pubDate,
        guid,
        source: "ReliefWeb",
      });
    }
  }

  return items;
}

export async function GET() {
  try {
    const rssUrl = process.env.WORLD_EVENTS_RSS_URL || "https://reliefweb.int/updates/rss.xml";
    const maxItems = parseInt(process.env.WORLD_EVENTS_MAX_ITEMS || "50", 10);

    // Fetch RSS feed
    const response = await fetch(rssUrl, {
      headers: {
        "User-Agent": "New World Alliances - Humanitarian News Aggregator",
        "Accept": "application/rss+xml, application/xml, text/xml",
      },
      // Cache for 5 minutes
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch RSS feed: ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRSS(xml);

    // Transform to WorldEvent format
    const events: WorldEvent[] = items.slice(0, maxItems).map((item, index) => ({
      id: `event-${index}-${Date.now()}`,
      title: item.title,
      link: item.link,
      description: item.description,
      pubDate: item.pubDate,
      source: item.source || "ReliefWeb",
    }));

    return NextResponse.json({
      events,
      total: events.length,
      source: "ReliefWeb",
      sourceUrl: "https://reliefweb.int",
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching world events:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch world events",
        events: [],
      },
      { status: 500 }
    );
  }
}
