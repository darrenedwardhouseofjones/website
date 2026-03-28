import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { renderTemplate } from "@/lib/services/email-template-service";

// POST /api/admin/email-templates/[slug]/preview
export async function POST(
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
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { slug } = await params;
    const body = await request.json();
    const { variables } = body;

    // Get the template
    const template = await prisma.email_templates.findUnique({ where: { slug } });
    if (!template) return NextResponse.json({ error: "Template not found" }, { status: 404 });

    // Use provided variables or defaults
    const sampleVars: Record<string, string> = {};
    if (Array.isArray(template.variables)) {
      for (const v of template.variables) {
        sampleVars[v] = variables?.[v] || `[${v}]`;
      }
    }

    const rendered = renderTemplate(template.bodyHtml, sampleVars);
    const renderedSubject = renderTemplate(template.subject, sampleVars);

    return NextResponse.json({ subject: renderedSubject, bodyHtml: rendered });
  } catch (error) {
    console.error("Failed to preview template:", error);
    return NextResponse.json({ error: "Failed to preview" }, { status: 500 });
  }
}
