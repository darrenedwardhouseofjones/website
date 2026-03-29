import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { StripeService } from "@/lib/services/stripe-service";
import { completeRegistration } from "@/lib/services/registration-completion";
import { validateCode, redeemCode } from "@/lib/services/promo-code-service";
import { checkPortalDuplicate, isPortalConfigured } from "@/lib/services/portal-client-service";
import { nanoid } from "nanoid";
import { validateBody } from "@/lib/validations";
import { ambassadorRegisterSchema } from "@/lib/validations/schemas";

// POST /api/ambassador/register - Create ambassador registration
export async function POST(request: NextRequest) {
  try {
    const validation = await validateBody(request, ambassadorRegisterSchema);

    if ("error" in validation) {
      return validation.error;
    }

    const {
      packageId,
      members,
      payItForwardSelections = [],
      promoCode,
      hardshipId,
      acceptedTerms,
    } = validation.data;

    const emails = members.map((m) => m.email);

    // --- Hardship magic link validation ---
    let hardshipApplication = null;
    if (hardshipId) {
      hardshipApplication = await prisma.hardship_applications.findUnique({
        where: { id: hardshipId },
        include: { ambassador_packages: true },
      });

      if (!hardshipApplication) {
        return NextResponse.json({ error: "Invalid link" }, { status: 400 });
      }
      if (hardshipApplication.status !== "APPROVED") {
        return NextResponse.json({ error: "Application not approved" }, { status: 400 });
      }
      if (hardshipApplication.magicLinkExpiresAt && hardshipApplication.magicLinkExpiresAt < new Date()) {
        return NextResponse.json({ error: "Link expired" }, { status: 400 });
      }
      if (hardshipApplication.magicLinkUsed) {
        return NextResponse.json({ error: "Link already used" }, { status: 400 });
      }

      // Verify hardship package matches request package
      if (hardshipApplication.requestedPackageId && hardshipApplication.requestedPackageId !== packageId) {
        return NextResponse.json({ error: "Invalid package selection" }, { status: 400 });
      }
    }

    // Check if emails already registered
    const existingProfiles = await prisma.ambassadors.findMany({
      where: { email: { in: emails } },
    });

    if (existingProfiles.length > 0) {
      const existingEmails = existingProfiles.map((p) => p.email).join(", ");
      return NextResponse.json(
        { error: `Email(s) already registered: ${existingEmails}` },
        { status: 400 }
      );
    }

    // Check portal duplicates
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
        const duplicateInfo = portalDuplicates.map(d =>
          `${d.email}${d.peaceAmbassadorNumber ? ` (PA# ${d.peaceAmbassadorNumber})` : ""}`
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

    // Get package details - server-side price (never trust client)
    const pkg = await prisma.ambassador_packages.findUnique({
      where: { id: packageId, isActive: true },
    });

    if (!pkg) {
      return NextResponse.json({ error: "Package not found or inactive" }, { status: 400 });
    }

    // Validate member count
    const adultCount = members.length;
    if (adultCount > pkg.adults + (pkg.maxChildren || 0)) {
      return NextResponse.json({ error: "Too many members for this package" }, { status: 400 });
    }

    // Validate Pay It Forward (server-side price lookup)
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

    // --- Server-side price calculation (never trust client amounts) ---
    let baseAmount = pkg.price;
    let discountAmount = 0;
    let promoCodeId: string | null = null;

    // Validate promo code if provided
    if (promoCode) {
      const firstMember = members[0];
      try {
        const promoResult = await validateCode(
          promoCode,
          packageId,
          firstMember.email,
          firstMember.firstName,
          firstMember.lastName
        );
        discountAmount = promoResult.discountAmount;
        promoCodeId = promoResult.promoCodeId;
      } catch {
        return NextResponse.json(
          { error: "Invalid or expired promo code" },
          { status: 400 }
        );
      }
    }

    const totalAmount = Math.max(0, baseAmount + payItForwardAmount - discountAmount);
    const isFreeRegistration = totalAmount === 0;

    const settings = await PaymentSettingsService.getSettings();
    const orderNumber = `NWA-${nanoid(8).toUpperCase()}`;

    // Create registration with members
    const registration = await prisma.$transaction(async (tx) => {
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
          promoCodeId,
          acceptedTerms: true,
          acceptedTermsAt: new Date(),
          acceptedTermsVersion: "1.0",
          contactEmail: members[0].email,
          contactName: `${members[0].firstName} ${members[0].lastName}`,
          updatedAt: new Date(),
          ambassadors: {
            create: members.map((member) => ({
              id: crypto.randomUUID(),
              ambassadorId: `AMB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
              firstName: member.firstName,
              lastName: member.lastName,
              email: member.email,
              dateOfBirth: new Date(member.dateOfBirth),
              country: member.country,
              photoPath: member.photoPath || null,
              phone: member.phone || null,
              status: "ACTIVE",
              isVerified: false,
              isHardship: !!hardshipId,
              hardshipApplicationId: hardshipId || null,
              updatedAt: new Date(),
            })),
          },
        },
        include: { ambassadors: true },
      });

      // Redeem promo code atomically if used
      if (promoCodeId && discountAmount > 0) {
        await redeemCode(promoCodeId, reg.id, discountAmount, tx);
      }

      return reg;
    });

    // Mark hardship magic link as used
    if (hardshipId && hardshipApplication) {
      await prisma.hardship_applications.update({
        where: { id: hardshipId },
        data: {
          magicLinkUsed: true,
          completedAt: new Date(),
          registrationId: registration.id,
          status: "COMPLETED",
        },
      });
    }

    // Handle free registrations ($0 balance) - complete with portal sync
    if (isFreeRegistration) {
      await completeRegistration(registration.id, {
        payItForwardSelections: validatedSelections.length > 0 ? validatedSelections : undefined,
      });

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

    // Create Stripe payment intent for the remaining balance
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
        promoCodeId: promoCodeId || "",
        discountAmount: discountAmount.toString(),
      },
    });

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
    const message = error instanceof Error ? error.message : "Failed to create registration";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
