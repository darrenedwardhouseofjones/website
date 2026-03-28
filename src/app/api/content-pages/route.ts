import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/content-pages?type=terms|privacy
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    if (!type || !["terms", "privacy"].includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    const settings = await prisma.site_settings.findFirst();
    if (!settings) return NextResponse.json({ content: null, version: null });

    const content = type === "terms" ? settings.termsContent : settings.privacyContent;
    const version = type === "terms" ? settings.termsVersion : settings.privacyVersion;

    return NextResponse.json({
      content: content || null,
      version: version || null,
    });
  } catch (error) {
    console.error("Failed to fetch content page:", error);
    return NextResponse.json({ error: "Failed to fetch content" }, { status: 500 });
  }
}
