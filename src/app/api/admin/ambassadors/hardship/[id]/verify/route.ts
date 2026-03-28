import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody, validationError } from "@/lib/validations";
import { uuidSchema, hardshipVerifySchema } from "@/lib/validations/schemas";
import { generateHardshipCode } from "@/lib/services/promo-code-service";
import { sendEmail } from "@/lib/email/service";
import { generateHardshipApprovedEmail } from "@/lib/email/service";

function validateId(id: string) {
  const result = uuidSchema.safeParse(id);
  if (!result.success) {
    return { success: false as const, error: validationError("Invalid application ID format") };
  }
  return { success: true as const, data: result.data };
}

// POST /api/admin/ambassadors/hardship/[id]/verify
// Second admin verifies the nomination (second approval)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Validate request body
    const bodyValidation = await validateBody(request, hardshipVerifySchema);
    if ("error" in bodyValidation) {
      return bodyValidation.error;
    }

    const { reviewNotes } = bodyValidation.data;

    // Get application with package
    const application = await prisma.hardship_applications.findUnique({
      where: { id: idValidation.data },
      include: { ambassador_packages: true },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "NOMINATED") {
      return NextResponse.json(
        { error: "Application must be in NOMINATED status to verify" },
        { status: 400 }
      );
    }

    // Verify different admin from nominator (zero trust)
    if (application.nominatedBy === session.user.id) {
      return NextResponse.json(
        { error: "You cannot verify your own nomination" },
        { status: 400 }
      );
    }

    // Get package price for promo code
    if (!application.ambassador_packages) {
      return NextResponse.json(
        { error: "Associated package not found" },
        { status: 400 }
      );
    }

    const packagePrice = application.ambassador_packages.price;

    // Generate promo code locked to applicant
    const { code: promoCode, promoCodeId } = await generateHardshipCode(
      application.id,
      application.email,
      application.firstName,
      application.lastName,
      application.dateOfBirth,
      application.requestedPackageId!,
      packagePrice
    );

    // Set magic link expiry to 30 days
    const magicLinkExpiresAt = new Date();
    magicLinkExpiresAt.setDate(magicLinkExpiresAt.getDate() + 30);

    // Update application
    const updated = await prisma.hardship_applications.update({
      where: { id: idValidation.data },
      data: {
        status: "APPROVED",
        verifiedBy: session.user.id,
        verifiedAt: new Date(),
        reviewNotes: reviewNotes || application.reviewNotes,
        promoCode,
        magicLinkSentAt: new Date(),
        magicLinkExpiresAt,
      },
    });

    // Build magic link URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://newworldalliances.org";
    const magicLink = `${baseUrl}/join/payment?hs_id=${application.id}`;

    // Send approval email with magic link + promo code
    const expiryDate = magicLinkExpiresAt.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const { subject, html } = generateHardshipApprovedEmail({
      firstName: application.firstName,
      lastName: application.lastName,
      magicLink,
      promoCode,
      expiryDate,
    });

    await sendEmail({
      to: application.email,
      subject,
      html,
    });

    // Log admin action
    await prisma.audit_logs.create({
      data: {
        id: crypto.randomUUID(),
        userId: session.user.id,
        action: "HARDSHIP_VERIFY",
        entity: "hardship_applications",
        entityId: application.id,
        details: {
          promoCodeId,
          applicantEmail: application.email,
          nominatedBy: application.nominatedBy,
        },
      },
    });

    return NextResponse.json({
      success: true,
      application: {
        id: updated.id,
        status: updated.status,
        promoCode,
        magicLinkExpiresAt: updated.magicLinkExpiresAt,
      },
    });
  } catch (error) {
    console.error("Failed to verify application:", error);
    return NextResponse.json(
      { error: "Failed to verify application" },
      { status: 500 }
    );
  }
}
