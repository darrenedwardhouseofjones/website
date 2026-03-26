import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

// POST /api/ambassador/hardship - Submit hardship application
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      dateOfBirth,
      country,
      requestedPackageId,
      reason,
      photoPath,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !dateOfBirth || !country || !requestedPackageId || !reason) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Validate package exists
    const pkg = await prisma.ambassadorPackage.findUnique({
      where: { id: requestedPackageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json(
        { error: "Invalid package selection" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Check if email already exists as an ambassador
    const existingProfile = await prisma.ambassador.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: "This email is already registered as a Peace Ambassador" },
        { status: 400 }
      );
    }

    // Check for existing pending hardship application
    const existingApplication = await prisma.hardshipApplication.findFirst({
      where: {
        email: email.toLowerCase(),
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
    const application = await prisma.hardshipApplication.create({
      data: {
        applicationNumber,
        firstName,
        lastName,
        email: email.toLowerCase(),
        dateOfBirth: new Date(dateOfBirth),
        country,
        requestedPackageId,
        reason,
        photoPath: photoPath || null,
        status: "PENDING",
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
