import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET /api/admin/email-templates - List all templates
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

    const templates = await prisma.email_templates.findMany({
      orderBy: { name: "asc" },
    });

    const formatted = templates.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      subject: t.subject,
      variables: JSON.parse(t.variables || "[]"),
      isActive: t.isActive,
      updatedAt: t.updatedAt.toISOString(),
    }));

    return NextResponse.json({ templates: formatted });
  } catch (error) {
    console.error("Failed to fetch email templates:", error);
    return NextResponse.json({ error: "Failed to fetch templates" }, { status: 500 });
  }
}
