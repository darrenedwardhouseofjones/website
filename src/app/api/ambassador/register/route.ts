import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { StripeService } from "@/lib/services/stripe-service";
import { completeRegistration } from "@/lib/services/registration-completion";
import { checkPortalDuplicate, isPortalConfigured } from "@/lib/services/portal-client-service";
import { nanoid } from "nanoid";
import { validateBody } from "@/lib/validations";
import { ambassadorRegisterSchema } from "@/lib/validations/schemas";

// POST /api/ambassador/register - Create ambassador registration
export async function POST(request: NextRequest) {
  try {
    // Validate request body with Zod
    const validation = await validateBody(request, ambassadorRegisterSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const { packageId, members, payItForwardSelections = [] } = validation.data;

    // Extract validated emails (already normalized to lowercase by schema)
    const emails = members.map((m) => m.email);

    // Check if any emails are already registered locally
    const existingProfiles = await prisma.ambassadors.findMany({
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
    const pkg = await prisma.ambassador_packages.findUnique({
      where: { id: packageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json(
        { error: "Package not found or inactive" },
        { status: 400 }
      );
    }

    // Validate member count against package (already validated by Zod for max 10)
    const adultCount = members.length;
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

    for (const selection of payItForwardSelections) {
      const pifPackage = await prisma.ambassador_packages.findUnique({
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
      const reg = await tx.ambassador_registrations.create({
        data: {
          id: crypto.randomUUID(),
          orderNumber,
          packageId: pkg.id,
          packageAmount: pkg.price,
          totalAmount,
          currency: pkg.currency,
          paymentStatus: isFreeRegistration ? "COMPLETED" : "PENDING",
          payItForwardQty,
          payItForwardAmt: payItForwardAmount,
          contactEmail: members[0].email, // Already lowercase from schema
          contactName: `${members[0].firstName} ${members[0].lastName}`,
          updatedAt: new Date(),
          ambassadors: {
            create: members.map((member) => {
              // Generate unique ambassador ID for each member
              const ambassadorId = `AMB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
              return {
                id: crypto.randomUUID(),
                ambassadorId,
                firstName: member.firstName, // Already sanitized by schema
                lastName: member.lastName, // Already sanitized by schema
                email: member.email, // Already lowercase from schema
                dateOfBirth: new Date(member.dateOfBirth),
                country: member.country, // Already normalized to uppercase by schema
                photoPath: member.photoPath || null,
                status: "ACTIVE",
                isVerified: false,
                isHardship: false,
                updatedAt: new Date(),
              };
            }),
          },
        },
        include: {
          ambassadors: true,
        },
      });

      return reg;
    });

    // Handle free registrations ($0 balance) - complete immediately with portal sync
    if (isFreeRegistration) {
      await completeRegistration(registration.id);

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
    await prisma.ambassador_registrations.update({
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
