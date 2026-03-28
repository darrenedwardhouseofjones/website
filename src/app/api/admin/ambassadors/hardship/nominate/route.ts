import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody } from "@/lib/validations";
import { hardshipNominateSchema } from "@/lib/validations/schemas";

// POST /api/admin/ambassadors/hardship/nominate
// Admin nominates someone for hardship (this IS the first approval)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Validate request body
    const validation = await validateBody(request, hardshipNominateSchema);

    if ("error" in validation) {
      return validation.error;
    }

    const { firstName, lastName, email, dateOfBirth, country, requestedPackageId, reason } = validation.data;

    // Validate package exists
    const pkg = await prisma.ambassador_packages.findUnique({
      where: { id: requestedPackageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json({ error: "Invalid package selection" }, { status: 400 });
    }

    // Check email not already registered as ambassador
    const existingProfile = await prisma.ambassadors.findUnique({
      where: { email },
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: "This email is already registered as a Peace Ambassador" },
        { status: 400 }
      );
    }

    // Check no existing pending/nominated hardship application for this email
    const existingApplication = await prisma.hardship_applications.findFirst({
      where: {
        email,
        status: { in: ["PENDING", "NOMINATED", "UNDER_REVIEW", "APPROVED"] },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "An active application already exists for this email" },
        { status: 400 }
      );
    }

    // Generate application number
    const applicationNumber = `HSP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // Create with status NOMINATED (admin vouching = first approval)
    const application = await prisma.hardship_applications.create({
      data: {
        id: crypto.randomUUID(),
        applicationNumber,
        firstName,
        lastName,
        email,
        dateOfBirth: new Date(dateOfBirth),
        country,
        requestedPackageId,
        reason: reason || null,
        status: "NOMINATED",
        nominatedBy: session.user.id,
        nominatedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Log admin action
    await prisma.audit_logs.create({
      data: {
        id: crypto.randomUUID(),
        userId: session.user.id,
        action: "HARDSHIP_NOMINATE",
        entity: "hardship_applications",
        entityId: application.id,
        details: {
          applicantEmail: email,
          applicantName: `${firstName} ${lastName}`,
          packageId: requestedPackageId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      application: {
        id: application.id,
        applicationNumber: application.applicationNumber,
        status: application.status,
      },
    });
  } catch (error) {
    console.error("Failed to nominate hardship application:", error);
    return NextResponse.json(
      { error: "Failed to nominate application" },
      { status: 500 }
    );
  }
}
