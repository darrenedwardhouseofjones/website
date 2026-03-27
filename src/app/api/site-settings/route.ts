import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getSiteSettings = unstable_cache(
  async () => {
    try {
      const settings = await prisma.site_settings.findFirst();
      if (!settings) {
        return {
          siteName: "New World Alliances Foundation",
          siteTagline: "Guardians of Humanity's Agency in an Emergent World",
          siteLogo: null,
          siteFavicon: null,
          siteDescription: null,
          footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
          contactEmail: "info@newworldalliances.org",
          contactPhone: "+1 (555) 123-4567",
          contactPhoneSecondary: "+1 (555) 987-6543",
          contactAddress: "123 Unity Street",
          contactCity: "Global City",
          contactState: "World",
          contactPostalCode: "12345",
          contactCountry: "New Zealand",
          mapLatitude: -36.8485,
          mapLongitude: 174.7633,
          mapZoom: 15,
          hoursMonday: "9:00 AM - 6:00 PM",
          hoursTuesday: "9:00 AM - 6:00 PM",
          hoursWednesday: "9:00 AM - 6:00 PM",
          hoursThursday: "9:00 AM - 6:00 PM",
          hoursFriday: "9:00 AM - 6:00 PM",
          hoursSaturday: "10:00 AM - 2:00 PM",
          hoursSunday: "Closed",
          socialFacebook: null,
          socialTwitter: null,
          socialLinkedIn: null,
          socialInstagram: null,
          socialYouTube: null,
          primaryColor: "#14B8A7",
          accentColor: "#F97316",
        };
      }
      return settings;
    } catch (error) {
      console.error("Failed to fetch site settings:", error);
      return null;
    }
  },
  ["site-settings"],
  { revalidate: 60 } // Cache for 60 seconds
);

export async function GET() {
  const settings = await getSiteSettings();
  return Response.json(settings);
}
