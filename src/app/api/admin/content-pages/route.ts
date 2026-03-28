import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET /api/admin/content-pages
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const settings = await prisma.site_settings.findFirst();
    if (!settings) return NextResponse.json({ terms: "", privacy: "", termsVersion: "", privacyVersion: "" });

    return NextResponse.json({
      terms: settings.termsContent || "",
      privacy: settings.privacyContent || "",
      termsVersion: settings.termsVersion || "",
      privacyVersion: settings.privacyVersion || "",
    });
  } catch (error) {
    console.error("Failed to fetch content pages:", error);
    return NextResponse.json({ error: "Failed to fetch content pages" }, { status: 500 });
  }
}

// PUT /api/admin/content-pages
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await request.json();
    const { terms, privacy } = body;

    const settings = await prisma.site_settings.findFirst();
    if (!settings) return NextResponse.json({ error: "Settings not found" }, { status: 404 });

    const today = new Date().toISOString().split("T")[0];
    const data: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof terms === "string") {
      data.termsContent = terms;
      data.termsVersion = today;
    }
    if (typeof privacy === "string") {
      data.privacyContent = privacy;
      data.privacyVersion = today;
    }

    await prisma.site_settings.update({
      where: { id: settings.id },
      data,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update content pages:", error);
    return NextResponse.json({ error: "Failed to update content pages" }, { status: 500 });
  }
}
