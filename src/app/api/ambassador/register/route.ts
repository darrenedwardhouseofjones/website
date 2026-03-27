import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { StripeService } from "@/lib/services/stripe-service";
import { checkPortalDuplicate, isPortalConfigured } from "@/lib/services/portal-client-service";
import { nanoid } from "nanoid";

// POST /api/ambassador/register - Create ambassador registration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { packageId, members, payItForwardSelections = [] } = body as {
      packageId: string;
      members: Array<{
        firstName: string;
        lastName: string;
        email: string;
        dateOfBirth: string;
        country: string;
        photoPath?: string;
      }>;
      payItForwardSelections?: Array<{
        packageId: string;
        quantity: number;
      }>;
    };

    // Validate required fields
    if (!packageId) {
      return NextResponse.json(
        { error: "Package ID is required" },
        { status: 400 }
      );
    }

    if (!members || !Array.isArray(members) || members.length === 0) {
      return NextResponse.json(
        { error: "At least one member is required" },
        { status: 400 }
      );
    }

    // Validate each member has required fields
    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      if (!member.firstName || !member.lastName || !member.email || !member.dateOfBirth || !member.country) {
        return NextResponse.json(
          { error: `Member ${i + 1} is missing required fields` },
          { status: 400 }
        );
      }
    }

    // Check for duplicate emails within the registration
    const emails = members.map((m: { email: string }) => m.email.toLowerCase());
    const uniqueEmails = new Set(emails);
    if (emails.length !== uniqueEmails.size) {
      return NextResponse.json(
        { error: "Each member must have a unique email address" },
        { status: 400 }
      );
    }

    // Check if any emails are already registered locally
    const existingProfiles = await prisma.ambassador.findMany({
      where: {
        email: { in: emails },
      },
    });

    if (existingProfiles.length > 0) {
      const existingEmails = existingProfiles.map((p) => p.email).join(", ");
      return NextResponse.json(
        { error: `Email(s) already registered: ${existingEmails}` },
        { status: 400 }
      );
    }

    // Check if any emails exist in the portal (if configured)
    if (isPortalConfigured()) {
      const portalDuplicates: Array<{
        email: string;
        userName?: string;
        peaceAmbassadorNumber?: string;
      }> = [];

      for (const email of emails) {
        const portalCheck = await checkPortalDuplicate(email);
        if (portalCheck?.exists) {
          portalDuplicates.push({
            email,
            userName: portalCheck.userName,
            peaceAmbassadorNumber: portalCheck.peaceAmbassadorNumber,
          });
        }
      }

      if (portalDuplicates.length > 0) {
        // Return information about existing users
        const duplicateInfo = portalDuplicates.map(d =>
          `${d.email}${d.peaceAmbassadorNumber ? ` (PA# ${d.peaceAmbassadorNumber})` : ''}`
        ).join(", ");

        return NextResponse.json(
          {
            error: `The following email(s) are already registered as Peace Ambassadors: ${duplicateInfo}`,
            portalDuplicates: portalDuplicates.map(d => ({
              email: d.email,
              userName: d.userName,
              peaceAmbassadorNumber: d.peaceAmbassadorNumber,
            })),
          },
          { status: 400 }
        );
      }
    }

    // Get package details
    const pkg = await prisma.ambassadorPackage.findUnique({
      where: { id: packageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json(
        { error: "Package not found or inactive" },
        { status: 400 }
      );
    }

    // Validate member count against package
    const adultCount = members.length; // Simplified - all members are adults for now
    if (adultCount > pkg.adults + (pkg.maxChildren || 0)) {
      return NextResponse.json(
        { error: "Too many members for this package" },
        { status: 400 }
      );
    }

    // Validate and calculate Pay It Forward amounts
    let payItForwardAmount = 0;
    let payItForwardQty = 0;
    const validatedSelections: Array<{ packageId: string; quantity: number; price: number; name: string }> = [];

    for (const selection of payItForwardSelections || []) {
      const pifPackage = await prisma.ambassadorPackage.findUnique({
        where: { id: selection.packageId, isActive: true },
      });

      if (!pifPackage) {
        return NextResponse.json(
          { error: `Pay It Forward package not found: ${selection.packageId}` },
          { status: 400 }
        );
      }

      const selectionTotal = pifPackage.price * selection.quantity;
      payItForwardAmount += selectionTotal;
      payItForwardQty += selection.quantity;
      validatedSelections.push({
        packageId: selection.packageId,
        quantity: selection.quantity,
        price: pifPackage.price,
        name: pifPackage.name,
      });
    }

    const totalAmount = pkg.price + payItForwardAmount;

    // Get payment settings
    const settings = await PaymentSettingsService.getSettings();

    // Generate order number
    const orderNumber = `NWA-${nanoid(8).toUpperCase()}`;

    // Check if this is a $0 registration (free)
    const isFreeRegistration = totalAmount === 0;

    // Create registration with members in a transaction
    const registration = await prisma.$transaction(async (tx) => {
      // Create the registration
      const reg = await tx.ambassadorRegistration.create({
        data: {
          orderNumber,
          packageId: pkg.id,
          packageAmount: pkg.price,
          totalAmount,
          currency: pkg.currency,
          paymentStatus: isFreeRegistration ? "COMPLETED" : "PENDING",
          payItForwardQty,
          payItForwardAmt: payItForwardAmount,
          contactEmail: members[0].email.toLowerCase(),
          contactName: `${members[0].firstName} ${members[0].lastName}`,
          members: {
            create: members.map((member: {
              firstName: string;
              lastName: string;
              email: string;
              dateOfBirth: string;
              country: string;
              photoPath?: string;
            }) => {
              // Generate unique ambassador ID for each member
              const ambassadorId = `AMB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
              return {
                ambassadorId,
                firstName: member.firstName,
                lastName: member.lastName,
                email: member.email.toLowerCase(),
                dateOfBirth: new Date(member.dateOfBirth),
                country: member.country,
                photoPath: member.photoPath || null,
                status: "ACTIVE",
                isVerified: false,
                isHardship: false,
              };
            }),
          },
        },
        include: {
          members: true,
        },
      });

      return reg;
    });

    // Handle free registrations ($0 balance) - bypass payment systems
    if (isFreeRegistration) {
      return NextResponse.json({
        success: true,
        registrationId: registration.id,
        orderNumber,
        clientSecret: null,
        isFree: true,
        message: "Registration completed - no payment required",
      });
    }

    // For paid registrations, require Stripe
    if (!settings.stripeEnabled) {
      return NextResponse.json(
        { error: "Stripe payments are not enabled" },
        { status: 400 }
      );
    }

    // Create Stripe payment intent
    const paymentIntent = await StripeService.createPaymentIntent({
      amount: totalAmount,
      currency: pkg.currency,
      email: members[0].email,
      name: `${members[0].firstName} ${members[0].lastName}`,
      donationId: registration.id,
      metadata: {
        type: "ambassador_registration",
        registrationId: registration.id,
        orderNumber,
        packageId: pkg.id,
        packageName: pkg.name,
        memberCount: members.length.toString(),
        payItForwardQty: payItForwardQty.toString(),
        payItForwardSelections: JSON.stringify(validatedSelections),
      },
    });

    // Update registration with Stripe ID
    await prisma.ambassadorRegistration.update({
      where: { id: registration.id },
      data: {
        stripePaymentId: paymentIntent.paymentIntentId,
        paymentMethod: "STRIPE",
      },
    });

    return NextResponse.json({
      success: true,
      registrationId: registration.id,
      orderNumber,
      clientSecret: paymentIntent.clientSecret,
    });
  } catch (error) {
    console.error("Error creating ambassador registration:", error);
    return NextResponse.json(
      { error: "Failed to create registration" },
      { status: 500 }
    );
  }
}
