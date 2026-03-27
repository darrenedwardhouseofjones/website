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
  "albania": { lat: 41.1533, lng: 20.1683 },
  "algeria": { lat: 28.0339, lng: 1.6596 },
  "angola": { lat: -11.2027, lng: 17.8739 },
  "bosnia and herzegovina": { lat: 43.9159, lng: 17.6791 },
  "bosnia": { lat: 43.9159, lng: 17.6791 },
  "bangladesh": { lat: 23.6850, lng: 90.3563 },
  "benin": { lat: 9.3077, lng: 2.3158 },
  "burkina faso": { lat: 12.2383, lng: -1.5616 },
  "burundi": { lat: -3.3731, lng: 29.9189 },
  "cameroon": { lat: 7.3697, lng: 12.3547 },
  "central african republic": { lat: 6.6111, lng: 20.9394 },
  "chad": { lat: 15.4542, lng: 18.7322 },
  "congo": { lat: -0.2280, lng: 15.8277 },
  "democratic republic of the congo": { lat: -4.0383, lng: 21.7587 },
  "drc": { lat: -4.0383, lng: 21.7587 },
  "el salvador": { lat: 13.7942, lng: -88.8965 },
  "ethiopia": { lat: 9.1450, lng: 40.4897 },
  "gaza": { lat: 31.3547, lng: 34.3088 },
  "greece": { lat: 39.0742, lng: 21.8243 },
  "haiti": { lat: 18.9712, lng: -72.2852 },
  "iraq": { lat: 33.2232, lng: 43.6793 },
  "israel": { lat: 31.0461, lng: 34.8516 },
  "jordan": { lat: 30.5852, lng: 36.2384 },
  "kenya": { lat: -0.0236, lng: 37.9062 },
  "north macedonia": { lat: 41.5124, lng: 21.7453 },
  "republic of north macedonia": { lat: 41.5124, lng: 21.7453 },
  "lebanon": { lat: 33.8547, lng: 35.8623 },
  "libya": { lat: 26.3351, lng: 17.2283 },
  "mali": { lat: 17.5707, lng: -3.9962 },
  "moldova": { lat: 47.4116, lng: 28.3699 },
  "mozambique": { lat: -18.6657, lng: 35.5296 },
  "myanmar": { lat: 21.9162, lng: 95.9560 },
  "niger": { lat: 17.6078, lng: 8.0817 },
  "nigeria": { lat: 9.0820, lng: 8.6753 },
  "palestine": { lat: 31.9522, lng: 35.2332 },
  "papua new guinea": { lat: -6.3150, lng: 143.9555 },
  "somalia": { lat: 5.1521, lng: 46.1996 },
  "serbia": { lat: 44.0165, lng: 21.0059 },
  "slovenia": { lat: 46.1512, lng: 14.9955 },
  "serbia": { lat: 44.0165, lng: 21.0059 },
  "slovenia": { lat: 46.1512, lng: 14.9955 },
  "south sudan": { lat: 6.8770, lng: 31.3070 },
  "sri lanka": { lat: 7.8731, lng: 80.7718 },
  "sudan": { lat: 12.8628, lng: 30.2176 },
  "thailand": { lat: 15.8700, lng: 100.9925 },
  "thailand": { lat: 15.8700, lng: 100.9925 },
  "syria": { lat: 34.8021, lng: 38.9968 },
  "syrian arab republic": { lat: 34.8021, lng: 38.9968 },
  "tchad": { lat: 15.4542, lng: 18.7322 },
  "ukraine": { lat: 48.3794, lng: 31.1656 },
  "uganda": { lat: 1.3733, lng: 32.2903 },
  "cyprus": { lat: 35.1264, lng: 33.4299 },
  "sierra leone": { lat: 8.4606, lng: -13.2699 },
  "venezuela": { lat: 6.4238, lng: -66.5897 },
  "venezuela (bolivarian republic of)": { lat: 6.4238, lng: -66.5897 },
  "bolivarian republic of venezuela": { lat: 6.4238, lng: -66.5897 },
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

  // Try partial matches - check if any key is contained within the normalized name
  for (const [key, coords] of Object.entries(countryCoords)) {
    if (key === "") continue;
    // Check if the normalized name contains the key (e.g., "syrian arab republic" contains "syria")
    if (normalized.includes(key)) {
      return coords;
    }
    // Also check if the key contains the normalized name (reverse match)
    if (key.includes(normalized) && normalized.length >= 3) {
      return coords;
    }
  }

  return null;
}

// Extract countries from content or title
function extractCountries(content: string, title?: string): string[] {
  const countries: string[] = [];

  // First, try to extract from description (ReliefWeb format)
  // <div class="tag country">Country: Jordan</div>
  // <div class='tag country'>Countries: Jordan, Syria</div>
  const descPatterns = [
    // Pattern 1: div with tag country class
    /<div[^>]*class=['"][^'"]*tag\s+country[^'"]*['"][^>]*>\s*(?:Country|Countries):\s*([^<]+)<\/div>/i,
    // Pattern 2: any div containing Country:/Countries:
    /<div[^>]*>\s*(?:Country|Countries):\s*([^<]+)<\/div>/i,
    // Pattern 3: plain text format
    /(?:Country|Countries):\s*([^<\n]+)/i,
  ];

  for (const pattern of descPatterns) {
    const match = content.match(pattern);
    if (match) {
      const countryList = match[1]
        .split(",")
        .map((c) => c.trim())
        .map((c) => c.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>/g, "").trim())
        .filter((c) => c.length > 0);
      if (countryList.length > 0) {
        countries.push(...countryList);
        break;
      }
    }
  }

  // If no countries found in description, try extracting from title (UN News format)
  // Title format: "Syria: UN Commission documents..." or "DR Congo: violence intensifies..."
  if (countries.length === 0 && title) {
    // Match country at start of title before colon or dash
    const titleMatch = title.match(/^([A-Za-z][A-Za-z\s]+?)(?::|–|-|,)/);
    if (titleMatch) {
      let countryFromTitle = titleMatch[1].trim();
      // Normalize common variations
      const normalizations: Record<string, string> = {
        "dr congo": "Democratic Republic of the Congo",
        "drc": "Democratic Republic of the Congo",
        "dr cong": "Democratic Republic of the Congo",
        "congo": "Democratic Republic of the Congo",
        "haitian": "Haiti",
        "ukraine violence": "Ukraine",
        "sudan": "Sudan",
        "syria": "Syria",
        "myanmar": "Myanmar",
        "gaza": "Palestine",
        "iran": "Iran",
        "israel": "Israel",
        "lebanon": "Lebanon",
        "persian gulf": "Iran",
        "gulf war": "Iran",
        "haiti": "Haiti",
        "afghanistan": "Afghanistan",
        "yemen": "Yemen",
        "somalia": "Somalia",
        "iraq": "Iraq",
        "libya": "Libya",
      };
      const normalized = countryFromTitle.toLowerCase().trim();
      if (normalizations[normalized]) {
        countryFromTitle = normalizations[normalized];
      }
      if (countryFromTitle.length > 2 && !["the", "and", "for", "new", "world"].includes(normalized)) {
        countries.push(countryFromTitle);
      }
    }

    // Also scan title for known country keywords
    const countryKeywords = [
      "Ukraine", "Syria", "Sudan", "Gaza", "Haiti", "Myanmar", "Yemen",
      "Afghanistan", "Somalia", "Libya", "Iraq", "Iran", "Israel", "Lebanon",
      "DR Congo", "DRC", "Democratic Republic of the Congo",
      "Nigeria", "Mali", "Niger", "Chad", "Cameroon", "Ethiopia", "Kenya",
      "South Sudan", "Central African Republic", "Burkina Faso", "Venezuela",
      "Cuba", "Honduras", "Guatemala", "El Salvador", "Nicaragua", "Honduras",
    ];

    for (const keyword of countryKeywords) {
      if (title.toLowerCase().includes(keyword.toLowerCase()) &&
          !countries.some(c => c.toLowerCase() === keyword.toLowerCase())) {
        countries.push(keyword);
        break; // Only take the first match
      }
    }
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

    // Clean description - remove HTML tags and decode entities
    const cleanDescription = description
      // First decode HTML entities
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      // Then remove all HTML tags (including any created by decoding)
      .replace(/<[^>]*>/g, "")
      // Clean up any remaining < or > characters
      .replace(/[<>]/g, "")
      // Normalize whitespace
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 300);

    // Extract countries from original description (before cleaning) and title
    const countries = extractCountries(description, title);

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

async function fetchWithTimeout(url: string, options: RequestInit & { timeout?: number } = {}) {
  const { timeout = 15000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchWithRetry(url: string, maxRetries = 3): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, {
        headers: {
          "User-Agent": "New World Alliances - Humanitarian News Aggregator",
          "Accept": "application/rss+xml, application/xml, text/xml",
        },
        timeout: 10000 + (attempt * 5000), // Increase timeout with each retry
      });

      if (response.ok) {
        return response;
      }
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error as Error;
      console.log(`Attempt ${attempt}/${maxRetries} failed:`, error instanceof Error ? error.message : error);
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
      }
    }
  }

  throw lastError || new Error("Failed after all retries");
}

export async function GET() {
  try {
    const rssUrl = process.env.WORLD_EVENTS_RSS_URL || "https://reliefweb.int/updates/rss.xml";
    const maxItems = parseInt(process.env.WORLD_EVENTS_MAX_ITEMS || "50", 10);

    const response = await fetchWithRetry(rssUrl, 2);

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

      // Add small random offset to prevent overlapping markers (max 1 degree)
      const latOffset = (Math.random() - 0.5) * 2;
      const lngOffset = (Math.random() - 0.5) * 2;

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

    // Return sample data as fallback so the globe can still be demonstrated
    const sampleEvents: WorldEvent[] = [
      {
        id: "sample-1",
        title: "Humanitarian Crisis in Gaza: Urgent Aid Needed",
        link: "https://reliefweb.int/gaza-crisis",
        description: "The humanitarian situation in Gaza continues to deteriorate, with millions in need of food, water, and medical supplies. International organizations are calling for immediate ceasefire and humanitarian access.",
        pubDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Gaza", "Palestine"],
        lat: 31.3547,
        lng: 34.3088,
      },
      {
        id: "sample-2",
        title: "DRC: Ebola Outbreak Response Underway",
        link: "https://reliefweb.int/drc-ebola",
        description: "Health workers in Democratic Republic of the Congo are responding to a new Ebola outbreak. WHO and partners are supporting vaccination campaigns and contact tracing efforts.",
        pubDate: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Democratic Republic of the Congo"],
        lat: -4.0383,
        lng: 21.7587,
      },
      {
        id: "sample-3",
        title: "Sudan Conflict: Millions Displaced by Fighting",
        link: "https://reliefweb.int/sudan-conflict",
        description: "Ongoing conflict in Sudan has displaced over 7 million people, creating one of the world's largest displacement crises. Neighboring countries are struggling to cope with the influx of refugees.",
        pubDate: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Sudan"],
        lat: 12.8628,
        lng: 30.2176,
      },
      {
        id: "sample-4",
        title: "Ukraine: Winter Humanitarian Response Continues",
        link: "https://reliefweb.int/ukraine-winter",
        description: "As winter continues, humanitarian organizations in Ukraine are distributing heating supplies, warm clothing, and emergency shelter materials to affected communities.",
        pubDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Ukraine"],
        lat: 48.3794,
        lng: 31.1656,
      },
      {
        id: "sample-5",
        title: "Syria: Earthquake Recovery Efforts Ongoing",
        link: "https://reliefweb.int/syria-earthquake",
        description: "Recovery efforts continue in Syria following the devastating earthquake. Thousands of families remain in temporary shelters, requiring ongoing humanitarian support.",
        pubDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Syria"],
        lat: 34.8021,
        lng: 38.9968,
      },
      {
        id: "sample-6",
        title: "Yemen: Food Security Crisis Deepens",
        link: "https://reliefweb.int/yemen-food-crisis",
        description: "Over 17 million people in Yemen are facing acute food insecurity. Humanitarian agencies are scaling up food distribution and nutrition programs across the country.",
        pubDate: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Yemen"],
        lat: 15.5527,
        lng: 48.5164,
      },
      {
        id: "sample-7",
        title: "Somalia: Drought Response and Resilience Building",
        link: "https://reliefweb.int/somalia-drought",
        description: "Following severe drought conditions, humanitarian partners in Somalia are providing emergency water, food, and healthcare while building long-term resilience to climate shocks.",
        pubDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Somalia"],
        lat: 5.1521,
        lng: 46.1996,
      },
      {
        id: "sample-8",
        title: "Haiti: Gang Violence Displaces Thousands",
        link: "https://reliefweb.int/haiti-violence",
        description: "Escalating gang violence in Haiti's capital has forced thousands of families to flee their homes. Humanitarian organizations are providing emergency assistance to displaced populations.",
        pubDate: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Haiti"],
        lat: 18.9712,
        lng: -72.2852,
      },
      {
        id: "sample-9",
        title: "Myanmar: Humanitarian Access Improving in Some Areas",
        link: "https://reliefweb.int/myanmar-access",
        description: "Humanitarian organizations report improved access to some conflict-affected areas in Myanmar, allowing for expanded delivery of aid to displaced communities.",
        pubDate: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Myanmar"],
        lat: 21.9162,
        lng: 95.9560,
      },
      {
        id: "sample-10",
        title: "Afghanistan: Winter Aid Distribution Complete",
        link: "https://reliefweb.int/afghanistan-winter",
        description: "Humanitarian partners have completed winter aid distribution in Afghanistan, reaching over 2 million people with food, heating supplies, and warm clothing.",
        pubDate: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
        source: "ReliefWeb",
        countries: ["Afghanistan"],
        lat: 33.9391,
        lng: 67.7100,
      },
    ];

    return NextResponse.json({
      events: sampleEvents,
      total: sampleEvents.length,
      source: "ReliefWeb (Sample Data)",
      sourceUrl: "https://reliefweb.int",
      lastUpdated: new Date().toISOString(),
      fallback: true,
      message: "Using sample data - RSS feed unavailable",
    });
  }
}
