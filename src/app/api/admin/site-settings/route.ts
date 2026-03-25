import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidateTag } from "next/cache";

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    // Check if settings exist
    const existingSettings = await prisma.siteSettings.findFirst();

    let settings;
    if (existingSettings) {
      // Update existing settings
      settings = await prisma.siteSettings.update({
        where: { id: existingSettings.id },
        data: {
          siteName: data.siteName,
          siteTagline: data.siteTagline || null,
          siteLogo: data.siteLogo || null,
          siteFavicon: data.siteFavicon || null,
          siteDescription: data.siteDescription || null,
          footerText: data.footerText || null,
          contactEmail: data.contactEmail || null,
          contactPhone: data.contactPhone || null,
          contactPhoneSecondary: data.contactPhoneSecondary || null,
          contactAddress: data.contactAddress || null,
          contactCity: data.contactCity || null,
          contactState: data.contactState || null,
          contactPostalCode: data.contactPostalCode || null,
          contactCountry: data.contactCountry || null,
          mapLatitude: data.mapLatitude ? parseFloat(data.mapLatitude) : null,
          mapLongitude: data.mapLongitude ? parseFloat(data.mapLongitude) : null,
          mapZoom: data.mapZoom ? parseInt(data.mapZoom) : 15,
          hoursMonday: data.hoursMonday || null,
          hoursTuesday: data.hoursTuesday || null,
          hoursWednesday: data.hoursWednesday || null,
          hoursThursday: data.hoursThursday || null,
          hoursFriday: data.hoursFriday || null,
          hoursSaturday: data.hoursSaturday || null,
          hoursSunday: data.hoursSunday || null,
          socialFacebook: data.socialFacebook || null,
          socialTwitter: data.socialTwitter || null,
          socialLinkedIn: data.socialLinkedIn || null,
          socialInstagram: data.socialInstagram || null,
          socialYouTube: data.socialYouTube || null,
          primaryColor: data.primaryColor || "#14B8A7",
          accentColor: data.accentColor || "#F97316",
        },
      });
    } else {
      // Create new settings
      settings = await prisma.siteSettings.create({
        data: {
          siteName: data.siteName || "New World Alliances Foundation",
          siteTagline: data.siteTagline || null,
          siteLogo: data.siteLogo || null,
          siteFavicon: data.siteFavicon || null,
          siteDescription: data.siteDescription || null,
          footerText: data.footerText || null,
          contactEmail: data.contactEmail || null,
          contactPhone: data.contactPhone || null,
          contactPhoneSecondary: data.contactPhoneSecondary || null,
          contactAddress: data.contactAddress || null,
          contactCity: data.contactCity || null,
          contactState: data.contactState || null,
          contactPostalCode: data.contactPostalCode || null,
          contactCountry: data.contactCountry || null,
          mapLatitude: data.mapLatitude ? parseFloat(data.mapLatitude) : null,
          mapLongitude: data.mapLongitude ? parseFloat(data.mapLongitude) : null,
          mapZoom: data.mapZoom ? parseInt(data.mapZoom) : 15,
          hoursMonday: data.hoursMonday || null,
          hoursTuesday: data.hoursTuesday || null,
          hoursWednesday: data.hoursWednesday || null,
          hoursThursday: data.hoursThursday || null,
          hoursFriday: data.hoursFriday || null,
          hoursSaturday: data.hoursSaturday || null,
          hoursSunday: data.hoursSunday || null,
          socialFacebook: data.socialFacebook || null,
          socialTwitter: data.socialTwitter || null,
          socialLinkedIn: data.socialLinkedIn || null,
          socialInstagram: data.socialInstagram || null,
          socialYouTube: data.socialYouTube || null,
          primaryColor: data.primaryColor || "#14B8A7",
          accentColor: data.accentColor || "#F97316",
        },
      });
    }

    // Revalidate the cache
    revalidateTag("site-settings", "max");

    return Response.json(settings);
  } catch (error) {
    console.error("Failed to update site settings:", error);
    return Response.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
