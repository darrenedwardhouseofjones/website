import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";
import { validateBody } from "@/lib/validations";
import { hardshipApplicationSchema } from "@/lib/validations/schemas";

// POST /api/ambassador/hardship - Submit hardship application
export async function POST(request: NextRequest) {
  try {
    // Validate request body with Zod
    const validation = await validateBody(request, hardshipApplicationSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const {
      firstName,
      lastName,
      email,
      dateOfBirth,
      country,
      requestedPackageId,
      reason,
      photoPath,
    } = validation.data; // All fields are sanitized/normalized by schema

    // Validate package exists
    const pkg = await prisma.ambassador_packages.findUnique({
      where: { id: requestedPackageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json(
        { error: "Invalid package selection" },
        { status: 400 }
      );
    }

    // Check if email already exists as an ambassador
    const existingProfile = await prisma.ambassadors.findUnique({
      where: { email }, // Already lowercase from schema
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: "This email is already registered as a Peace Ambassador" },
        { status: 400 }
      );
    }

    // Check for existing pending hardship application
    const existingApplication = await prisma.hardship_applications.findFirst({
      where: {
        email, // Already lowercase from schema
        status: { in: ["PENDING", "UNDER_REVIEW", "APPROVED", "CREDIT_ASSIGNED"] },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "You already have a pending application. Please wait for a response." },
        { status: 400 }
      );
    }

    // Generate application number
    const applicationNumber = `HSP-${nanoid(8).toUpperCase()}`;

    // Create hardship application
    const application = await prisma.hardship_applications.create({
      data: {
        id: crypto.randomUUID(),
        applicationNumber,
        firstName, // Already sanitized by schema
        lastName, // Already sanitized by schema
        email, // Already lowercase from schema
        dateOfBirth: new Date(dateOfBirth),
        country, // Already normalized by schema
        requestedPackageId,
        reason, // Already sanitized by schema
        photoPath: photoPath || null,
        status: "PENDING",
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      applicationNumber,
    });
  } catch (error) {
    console.error("Error creating hardship application:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
