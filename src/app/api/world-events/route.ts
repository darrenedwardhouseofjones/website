import { NextResponse } from "next/server";

interface RSSItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  guid: string;
  source?: string;
  countries?: string[];
}

interface WorldEvent {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  countries: string[];
  lat: number;
  lng: number;
}

// Country coordinates lookup
const countryCoords: Record<string, { lat: number; lng: number }> = {
  "afghanistan": { lat: 33.9391, lng: 67.7100 },
  "algeria": { lat: 28.0339, lng: 1.6596 },
  "angola": { lat: -11.2027, lng: 17.8739 },
  "bangladesh": { lat: 23.6850, lng: 90.3563 },
  "burkina faso": { lat: 12.2383, lng: -1.5616 },
  "burundi": { lat: -3.3731, lng: 29.9189 },
  "cameroon": { lat: 7.3697, lng: 12.3547 },
  "central african republic": { lat: 6.6111, lng: 20.9394 },
  "chad": { lat: 15.4542, lng: 18.7322 },
  "congo": { lat: -0.2280, lng: 15.8277 },
  "democratic republic of the congo": { lat: -4.0383, lng: 21.7587 },
  "drc": { lat: -4.0383, lng: 21.7587 },
  "ethiopia": { lat: 9.1450, lng: 40.4897 },
  "gaza": { lat: 31.3547, lng: 34.3088 },
  "haiti": { lat: 18.9712, lng: -72.2852 },
  "iraq": { lat: 33.2232, lng: 43.6793 },
  "kenya": { lat: -0.0236, lng: 37.9062 },
  "lebanon": { lat: 33.8547, lng: 35.8623 },
  "libya": { lat: 26.3351, lng: 17.2283 },
  "mali": { lat: 17.5707, lng: -3.9962 },
  "mozambique": { lat: -18.6657, lng: 35.5296 },
  "myanmar": { lat: 21.9162, lng: 95.9560 },
  "niger": { lat: 17.6078, lng: 8.0817 },
  "nigeria": { lat: 9.0820, lng: 8.6753 },
  "palestine": { lat: 31.9522, lng: 35.2332 },
  "somalia": { lat: 5.1521, lng: 46.1996 },
  "south sudan": { lat: 6.8770, lng: 31.3070 },
  "sudan": { lat: 12.8628, lng: 30.2176 },
  "syria": { lat: 34.8021, lng: 38.9968 },
  "ukraine": { lat: 48.3794, lng: 31.1656 },
  "venezuela": { lat: 6.4238, lng: -66.5897 },
  "yemen": { lat: 15.5527, lng: 48.5164 },
  "zimbabwe": { lat: -19.0154, lng: 29.1549 },
};

// Get coordinates for a country name
function getCoords(countryName: string): { lat: number; lng: number } | null {
  const normalized = countryName.toLowerCase().trim();

  // Direct lookup
  if (countryCoords[normalized]) {
    return countryCoords[normalized];
  }

  // Try partial matches
  for (const [key, coords] of Object.entries(countryCoords)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return coords;
    }
  }

  return null;
}

// Extract countries from content
function extractCountries(content: string): string[] {
  const countries: string[] = [];

  // Look for "Countries: X, Y, Z" pattern
  const countriesMatch = content.match(/Countries?:\s*([^<\n]+)/i);
  if (countriesMatch) {
    const countryList = countriesMatch[1].split(",").map((c) => c.trim());
    countries.push(...countryList);
  }

  return countries.filter((c) => c.length > 0);
}

// Parse RSS XML
function parseRSS(xml: string): RSSItem[] {
  const items: RSSItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemContent = match[1];

    const getText = (tag: string): string => {
      const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i");
      const cdataMatch = itemContent.match(cdataRegex);
      if (cdataMatch) return cdataMatch[1].trim();

      const regularRegex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
      const regularMatch = itemContent.match(regularRegex);
      return regularMatch ? regularMatch[1].trim() : "";
    };

    const title = getText("title");
    const link = getText("link");
    const description = getText("description");
    const pubDate = getText("pubDate");
    const guid = getText("guid") || link;

    // Clean description
    const cleanDescription = description
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 300);

    // Extract countries from original description (before cleaning)
    const countries = extractCountries(description);

    if (title && link) {
      items.push({
        title,
        link,
        description: cleanDescription,
        pubDate,
        guid,
        source: "ReliefWeb",
        countries,
      });
    }
  }

  return items;
}

export async function GET() {
  try {
    const rssUrl = process.env.WORLD_EVENTS_RSS_URL || "https://reliefweb.int/updates/rss.xml";
    const maxItems = parseInt(process.env.WORLD_EVENTS_MAX_ITEMS || "50", 10);

    const response = await fetch(rssUrl, {
      headers: {
        "User-Agent": "New World Alliances - Humanitarian News Aggregator",
        "Accept": "application/rss+xml, application/xml, text/xml",
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch RSS feed: ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRSS(xml);

    // Transform to WorldEvent format with coordinates
    const events: WorldEvent[] = [];
    const usedIds = new Set<string>();

    for (const item of items) {
      if (events.length >= maxItems) break;

      // Get coordinates from countries
      let coords: { lat: number; lng: number } | null = null;
      let primaryCountry = "";

      for (const country of item.countries || []) {
        const c = getCoords(country);
        if (c) {
          coords = c;
          primaryCountry = country;
          break;
        }
      }

      // If no country found, use a default (center of Africa for humanitarian focus)
      if (!coords) {
        coords = { lat: 0, lng: 20 };
        primaryCountry = "Global";
      }

      // Create unique ID
      const id = `event-${events.length}-${Date.now()}`;

      // Add small random offset to prevent overlapping markers
      const latOffset = (Math.random() - 0.5) * 5;
      const lngOffset = (Math.random() - 0.5) * 5;

      events.push({
        id,
        title: item.title,
        link: item.link,
        description: item.description,
        pubDate: item.pubDate,
        source: item.source || "ReliefWeb",
        countries: item.countries || [primaryCountry],
        lat: coords.lat + latOffset,
        lng: coords.lng + lngOffset,
      });
    }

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
