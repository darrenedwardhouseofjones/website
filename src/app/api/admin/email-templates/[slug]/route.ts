import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET /api/admin/email-templates/[slug]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { slug } = await params;
    const template = await prisma.email_templates.findUnique({ where: { slug } });
    if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({
      id: template.id,
      slug: template.slug,
      name: template.name,
      subject: template.subject,
      bodyHtml: template.bodyHtml,
      variables: JSON.parse(template.variables || "[]"),
      isActive: template.isActive,
      updatedAt: template.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch template:", error);
    return NextResponse.json({ error: "Failed to fetch template" }, { status: 500 });
  }
}

// PUT /api/admin/email-templates/[slug]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { slug } = await params;
    const body = await request.json();
    const { subject, bodyHtml, isActive } = body;

    const template = await prisma.email_templates.update({
      where: { slug },
      data: {
        ...(subject !== undefined && { subject }),
        ...(bodyHtml !== undefined && { bodyHtml }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ template });
  } catch (error) {
    console.error("Failed to update template:", error);
    return NextResponse.json({ error: "Failed to update template" }, { status: 500 });
  }
}
