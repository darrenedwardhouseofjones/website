import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { StripeService } from "@/lib/services/stripe-service";
import { PayPalService } from "@/lib/services/paypal-service";
import { nanoid } from "nanoid";
import { validateBody } from "@/lib/validations";
import { donationSchema } from "@/lib/validations/schemas";

// POST /api/donations/create - Create a new donation
export async function POST(request: NextRequest) {
  try {
    // Validate request body with Zod
    const validation = await validateBody(request, donationSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const {
      amount,
      currency,
      donationType,
      paymentMethod,
      email,
      name,
      isAnonymous,
      country,
      message,
      dedication,
      campaign,
      projectId,
    } = validation.data; // All fields are validated and sanitized by Zod

    // Get settings
    const settings = await PaymentSettingsService.getSettings();

    // Validate amount against minimum
    if (amount < settings.minDonationAmount) {
      return NextResponse.json(
        { error: `Minimum donation is ${(settings.minDonationAmount / 100).toFixed(2)} ${currency}` },
        { status: 400 }
      );
    }

    // Generate donation reference
    const donationRef = `DON-${nanoid(8).toUpperCase()}`;

    // Create donation record
    const donation = await prisma.site_donations.create({
      data: {
        id: crypto.randomUUID(),
        amount,
        currency,
        donationType,
        paymentMethod,
        email,
        name,
        isAnonymous,
        country,
        message,
        dedication: dedication ? JSON.stringify(dedication) : null,
        campaign,
        source: 'website', // Default source
        projectId,
        status: "PENDING",
      },
    });

    // Handle payment based on method
    let paymentData: Record<string, unknown> = {};

    if (paymentMethod === "STRIPE") {
      if (!settings.stripeEnabled) {
        return NextResponse.json(
          { error: "Stripe payments are not enabled" },
          { status: 400 }
        );
      }

      if (donationType === "ONE_TIME") {
        // Create payment intent for one-time donation
        const stripeData = await StripeService.createPaymentIntent({
          amount,
          currency,
          email,
          name,
          donationId: donation.id,
          metadata: {
            donationRef,
            campaign: campaign || "",
            projectId: projectId || "",
          },
        });

        paymentData = {
          clientSecret: stripeData.clientSecret,
          paymentIntentId: stripeData.paymentIntentId,
        };

        // Update donation with Stripe ID
        await prisma.site_donations.update({
          where: { id: donation.id },
          data: {
            stripePaymentIntentId: stripeData.paymentIntentId,
          },
        });
      } else {
        // Create subscription for recurring donation
        const interval = donationType === "MONTHLY" ? "monthly" : "yearly";
        const subscriptionData = await StripeService.createSubscription({
          amount,
          currency,
          email,
          name,
          donationId: donation.id,
          interval,
        });

        paymentData = {
          clientSecret: subscriptionData.clientSecret,
          subscriptionId: subscriptionData.subscriptionId,
          customerId: subscriptionData.customerId,
        };

        // Update donation with subscription info
        await prisma.site_donations.update({
          where: { id: donation.id },
          data: {
            stripeCustomerId: subscriptionData.customerId,
            stripeSubscriptionId: subscriptionData.subscriptionId,
          },
        });
      }
    } else if (paymentMethod === "PAYPAL") {
      if (!settings.paypalEnabled) {
        return NextResponse.json(
          { error: "PayPal payments are not enabled" },
          { status: 400 }
        );
      }

      // Create PayPal order
      const paypalOrder = await PayPalService.createOrder({
        amount,
        currency,
        email,
        name,
        donationId: donation.id,
        donationType,
      });

      // Find the approval URL
      const approvalUrl = paypalOrder.links.find(
        (link) => link.rel === "approve"
      )?.href;

      paymentData = {
        orderId: paypalOrder.id,
        approvalUrl,
      };

      // Update donation with PayPal order ID
      await prisma.site_donations.update({
        where: { id: donation.id },
        data: {
          paypalOrderId: paypalOrder.id,
        },
      });
    } else if (paymentMethod === "BANK_TRANSFER") {
      if (!settings.bankTransferEnabled) {
        return NextResponse.json(
          { error: "Bank transfer is not enabled" },
          { status: 400 }
        );
      }

      // Check if bank transfer is available for the donor's country
      if (country) {
        const available = await PaymentSettingsService.isBankTransferAvailable(country);
        if (!available) {
          return NextResponse.json(
            { error: "Bank transfer is only available for donors in " + settings.bankCountry },
            { status: 400 }
          );
        }
      }

      // Generate a reference for the bank transfer
      const bankRef = `NWA-${nanoid(8).toUpperCase()}`;

      // Update donation with bank reference
      await prisma.site_donations.update({
        where: { id: donation.id },
        data: {
          bankReference: bankRef,
        },
      });

      paymentData = {
        bankReference: bankRef,
        bankDetails: {
          bankName: settings.bankName,
          accountName: settings.bankAccountName,
          accountNumber: settings.bankAccountNumber,
          routingNumber: settings.bankRoutingNumber,
          instructions: settings.bankInstructions,
        },
      };
    }

    return NextResponse.json({
      success: true,
      donation: {
        id: donation.id,
        reference: donationRef,
        amount,
        currency,
        status: donation.status,
      },
      payment: paymentData,
    });
  } catch (error) {
    console.error("Error creating donation:", error);
    return NextResponse.json(
      { error: "Failed to create donation" },
      { status: 500 }
    );
  }
}
