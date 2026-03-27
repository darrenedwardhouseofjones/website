import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody, validationError } from "@/lib/validations";
import { cuidSchema, hardshipReviewSchema } from "@/lib/validations/schemas";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return {
      success: false,
      error: validationError("Invalid application ID format"),
    };
  }
  return { success: true, data: result.data };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Validate request body with Zod
    const bodyValidation = await validateBody(request, hardshipReviewSchema);

    if ('error' in bodyValidation) {
      return bodyValidation.error;
    }

    const { reviewNotes } = bodyValidation.data;

    // Get the application with requested package
    const application = await prisma.hardshipApplication.findUnique({
      where: { id },
      include: { requestedPackage: true },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "PENDING" && application.status !== "UNDER_REVIEW") {
      return NextResponse.json(
        { error: "Application is not in a reviewable state" },
        { status: 400 }
      );
    }

    // Try to find a credit matching the requested package first
    let availableCredit = null;
    if (application.requestedPackageId) {
      availableCredit = await prisma.payItForwardCredit.findFirst({
        where: {
          status: "AVAILABLE",
          packageId: application.requestedPackageId,
        },
        include: { package: true },
      });
    }

    // If no matching credit, try any available credit
    if (!availableCredit) {
      availableCredit = await prisma.payItForwardCredit.findFirst({
        where: { status: "AVAILABLE" },
        include: { package: true },
      });
    }

    if (!availableCredit) {
      return NextResponse.json(
        { error: "No Pay It Forward credits available" },
        { status: 400 }
      );
    }

    const creditPackage = availableCredit.package;

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Update the credit to RESERVED
      const credit = await tx.payItForwardCredit.update({
        where: { id: availableCredit.id },
        data: {
          status: "USED",
          usedAt: new Date(),
        },
      });

      // Generate unique ambassador ID
      const year = new Date().getFullYear();
      const count = await tx.ambassador.count();
      const ambassadorId = `AMB-${year}-${String(count + 1).padStart(4, "0")}`;

      // Create ambassador profile
      const profile = await tx.ambassador.create({
        data: {
          ambassadorId,
          firstName: application.firstName,
          lastName: application.lastName,
          email: application.email,
          dateOfBirth: application.dateOfBirth,
          country: application.country,
          photoPath: application.photoPath,
          photoUrl: application.photoUrl,
          isHardship: true,
          hardshipApplicationId: application.id,
          isVerified: true,
          status: "ACTIVE",
        },
      });

      // Link credit to profile
      await tx.payItForwardCredit.update({
        where: { id: credit.id },
        data: { usedById: profile.id },
      });

      // Update the application
      const updated = await tx.hardshipApplication.update({
        where: { id },
        data: {
          status: "COMPLETED",
          reviewedBy: session.user.id,
          reviewedAt: new Date(),
          reviewNotes,
          assignedCreditId: credit.id,
        },
      });

      return { application: updated, profile, credit };
    });

    return NextResponse.json({
      success: true,
      application: {
        id: result.application.id,
        status: result.application.status,
      },
      profile: {
        id: result.profile.id,
        email: result.profile.email,
      },
      assignedPackage: {
        id: creditPackage.id,
        name: creditPackage.name,
      },
      packageMatch: application.requestedPackageId === creditPackage.id,
    });
  } catch (error) {
    console.error("Failed to approve application:", error);
    return NextResponse.json(
      { error: "Failed to approve application" },
      { status: 500 }
    );
  }
}
