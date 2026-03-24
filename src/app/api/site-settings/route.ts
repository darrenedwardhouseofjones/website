import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getSiteSettings = unstable_cache(
  async () => {
    try {
      const settings = await prisma.siteSettings.findFirst();
      if (!settings) {
        return {
          siteName: "New World Alliances Foundation",
          siteTagline: "Guardians of Humanity's Agency in an Emergent World",
          siteLogo: null,
          siteFavicon: null,
          siteDescription: null,
          footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
          contactEmail: null,
          contactPhone: null,
          contactAddress: null,
          socialFacebook: null,
          socialTwitter: null,
          socialLinkedIn: null,
          socialInstagram: null,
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
  }
);

export async function GET() {
  const settings = await getSiteSettings();
  return Response.json(settings);
}
