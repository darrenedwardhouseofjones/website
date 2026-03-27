import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { validateSearchParams } from "@/lib/validations";
import { donationsQuerySchema } from "@/lib/validations/schemas";

// GET /api/donations - Get public donation stats
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, donationsQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { campaign: campaignSlug } = queryValidation.data;

    // Get active campaign if specified
    let campaign = null;
    if (campaignSlug) {
      campaign = await prisma.donation_campaigns.findUnique({
        where: { slug: campaignSlug, isActive: true },
      });
    }

    // Get total stats
    const stats = await prisma.site_donations.aggregate({
      where: {
        status: "SUCCEEDED",
        ...(campaign ? { campaign: campaignSlug! } : {}),
      },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    // Get payment settings for public display
    const settings = await PaymentSettingsService.getPublicSettings();

    return NextResponse.json({
      totalRaised: stats._sum.amount || 0,
      donorCount: stats._count,
      campaign: campaign
        ? {
            name: campaign.name,
            goalAmount: campaign.goalAmount,
            totalRaised: campaign.totalRaised,
            donorCount: campaign.donorCount,
          }
        : null,
      paymentMethods: {
        stripe: settings.stripeEnabled,
        paypal: settings.paypalEnabled,
        bankTransfer: settings.bankTransferEnabled,
      },
      stripeEnabled: settings.stripeEnabled,
      stripePublishableKey: settings.stripePublishableKey,
      paypalEnabled: settings.paypalEnabled,
      bankTransferEnabled: settings.bankTransferEnabled,
      bankCountry: settings.bankCountry,
      bankName: settings.bankName,
      bankAccountName: settings.bankAccountName,
      bankAccountNumber: settings.bankAccountNumber,
      bankRoutingNumber: settings.bankRoutingNumber,
      bankInstructions: settings.bankInstructions,
      suggestedAmounts: settings.suggestedAmounts,
      minDonationAmount: settings.minDonationAmount,
      defaultCurrency: settings.defaultCurrency,
    });
  } catch (error) {
    console.error("Error fetching donation stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch donation stats" },
      { status: 500 }
    );
  }
}
