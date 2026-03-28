import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody, validationError } from "@/lib/validations";
import { uuidSchema, hardshipReviewSchema } from "@/lib/validations/schemas";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = uuidSchema.safeParse(id);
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
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin"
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
    const application = await prisma.hardship_applications.findUnique({
      where: { id },
      include: { ambassador_packages: true },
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
      availableCredit = await prisma.pay_it_forward_credits.findFirst({
        where: {
          status: "AVAILABLE",
          packageId: application.requestedPackageId,
        },
        include: { ambassador_packages: true },
      });
    }

    // If no matching credit, try any available credit
    if (!availableCredit) {
      availableCredit = await prisma.pay_it_forward_credits.findFirst({
        where: { status: "AVAILABLE" },
        include: { ambassador_packages: true },
      });
    }

    if (!availableCredit) {
      return NextResponse.json(
        { error: "No Pay It Forward credits available" },
        { status: 400 }
      );
    }

    const creditPackage = availableCredit.ambassador_packages;

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Update the credit to USED
      const credit = await tx.pay_it_forward_credits.update({
        where: { id: availableCredit.id },
        data: {
          status: "USED",
          usedAt: new Date(),
        },
      });

      // Generate unique ambassador ID
      const year = new Date().getFullYear();
      const count = await tx.ambassadors.count();
      const ambassadorId = `AMB-${year}-${String(count + 1).padStart(4, "0")}`;

      // Create ambassador profile
      const profile = await tx.ambassadors.create({
        data: {
          id: crypto.randomUUID(),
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
          updatedAt: new Date(),
        },
      });

      // Link credit to profile
      await tx.pay_it_forward_credits.update({
        where: { id: credit.id },
        data: { usedById: profile.id },
      });

      // Update the application
      const updated = await tx.hardship_applications.update({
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
