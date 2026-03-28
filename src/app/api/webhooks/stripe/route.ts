import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StripeService } from "@/lib/services/stripe-service";
import { completeRegistration } from "@/lib/services/registration-completion";
import type Stripe from "stripe";

// POST /api/webhooks/stripe - Handle Stripe webhooks
export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature header" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = await StripeService.verifyWebhookSignature(payload, signature);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return NextResponse.json(
        { error: "Webhook signature verification failed" },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case "payment_intent.payment_failed":
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case "customer.subscription.created":
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case "invoice.paid":
        await handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      case "charge.refunded":
        await handleChargeRefunded(event.data.object as Stripe.Charge);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error handling Stripe webhook:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const { donationId, type, registrationId } = paymentIntent.metadata;

  // Handle ambassador registration payments
  if (type === "ambassador_registration" && registrationId) {
    await handleAmbassadorPaymentSucceeded(paymentIntent, registrationId);
    return;
  }

  // Handle regular donations
  if (!donationId) {
    console.error("No donationId in payment intent metadata");
    return;
  }

  // Update donation status
  const donation = await prisma.site_donations.update({
    where: { id: donationId },
    data: {
      status: "SUCCEEDED",
      stripeChargeId: paymentIntent.latest_charge as string,
      processedAt: new Date(),
    },
  });

  // Update campaign stats if applicable
  if (donation.campaign) {
    await prisma.donation_campaigns.update({
      where: { slug: donation.campaign },
      data: {
        totalRaised: { increment: donation.amount },
        donorCount: { increment: 1 },
      },
    });
  }

  console.log(`Donation ${donationId} succeeded`);
}

async function handleAmbassadorPaymentSucceeded(
  paymentIntent: Stripe.PaymentIntent,
  registrationId: string
) {
  const { payItForwardSelections } = paymentIntent.metadata;

  // Parse package selections from metadata
  type PifSelection = { packageId: string; quantity: number; price: number; name: string };
  let selections: PifSelection[] = [];
  try {
    selections = payItForwardSelections ? JSON.parse(payItForwardSelections) : [];
  } catch {
    selections = [];
  }

  // Use shared completion function
  await completeRegistration(registrationId, {
    stripePaymentId: paymentIntent.id,
    payItForwardSelections: selections,
  });

  console.log(`Ambassador registration ${registrationId} payment succeeded`);
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { donationId, type, registrationId } = paymentIntent.metadata;

  // Handle ambassador registration payment failure
  if (type === "ambassador_registration" && registrationId) {
    await prisma.ambassador_registrations.update({
      where: { id: registrationId },
      data: {
        paymentStatus: "FAILED",
      },
    });
    console.log(`Ambassador registration ${registrationId} payment failed`);
    return;
  }

  if (!donationId) return;

  await prisma.site_donations.update({
    where: { id: donationId },
    data: {
      status: "FAILED",
    },
  });

  console.log(`Donation ${donationId} failed`);
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const donationId = subscription.metadata.donationId;

  if (!donationId) return;

  await prisma.site_donations.update({
    where: { id: donationId },
    data: {
      stripeSubscriptionId: subscription.id,
      subscriptionStatus: "ACTIVE",
      status: "SUCCEEDED",
      processedAt: new Date(),
    },
  });

  console.log(`Subscription ${subscription.id} created for donation ${donationId}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const donationId = subscription.metadata.donationId;

  if (!donationId) return;

  const statusMap: Record<string, string> = {
    active: "ACTIVE",
    past_due: "PAST_DUE",
    canceled: "CANCELLED",
    expired: "EXPIRED",
  };

  await prisma.site_donations.update({
    where: { id: donationId },
    data: {
      subscriptionStatus: statusMap[subscription.status] as any || "ACTIVE",
    },
  });

  console.log(`Subscription ${subscription.id} updated`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const donationId = subscription.metadata.donationId;

  if (!donationId) return;

  await prisma.site_donations.update({
    where: { id: donationId },
    data: {
      subscriptionStatus: "CANCELLED",
    },
  });

  console.log(`Subscription ${subscription.id} cancelled`);
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // Handle recurring payment success
  const subscriptionDetails = invoice.parent?.subscription_details;
  if (!subscriptionDetails) return;

  const subscriptionId = typeof subscriptionDetails.subscription === 'string'
    ? subscriptionDetails.subscription
    : subscriptionDetails.subscription.id;

  if (!subscriptionId) return;

  const subscription = await prisma.site_donations.findFirst({
    where: { stripeSubscriptionId: subscriptionId },
  });

  if (!subscription) return;

  const customerId = typeof invoice.customer === 'string'
    ? invoice.customer
    : invoice.customer?.id;

  // Create a new donation record for the recurring payment
  await prisma.site_donations.create({
    data: {
      id: crypto.randomUUID(),
      amount: invoice.amount_paid,
      currency: invoice.currency.toUpperCase(),
      donationType: subscription.donationType,
      paymentMethod: "STRIPE",
      stripeSubscriptionId: subscriptionId,
      stripeCustomerId: customerId || null,
      email: subscription.email,
      name: subscription.name,
      isAnonymous: subscription.isAnonymous,
      campaign: subscription.campaign,
      status: "SUCCEEDED",
      processedAt: new Date(),
    },
  });

  // Update campaign stats
  if (subscription.campaign) {
    await prisma.donation_campaigns.update({
      where: { slug: subscription.campaign },
      data: {
        totalRaised: { increment: invoice.amount_paid },
        donorCount: { increment: 1 },
      },
    });
  }

  console.log(`Invoice ${invoice.id} paid for subscription ${subscriptionId}`);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionDetails = invoice.parent?.subscription_details;
  if (!subscriptionDetails) return;

  const subscriptionId = typeof subscriptionDetails.subscription === 'string'
    ? subscriptionDetails.subscription
    : subscriptionDetails.subscription.id;

  if (!subscriptionId) return;

  await prisma.site_donations.updateMany({
    where: { stripeSubscriptionId: subscriptionId },
    data: {
      subscriptionStatus: "PAST_DUE",
    },
  });

  console.log(`Invoice ${invoice.id} payment failed`);
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  const paymentIntentId = charge.payment_intent as string;

  if (!paymentIntentId) return;

  const donation = await prisma.site_donations.findFirst({
    where: { stripePaymentIntentId: paymentIntentId },
  });

  if (!donation) return;

  const isFullRefund = charge.amount_refunded === charge.amount;

  await prisma.site_donations.update({
    where: { id: donation.id },
    data: {
      status: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
      refundedAt: new Date(),
    },
  });

  // Update campaign stats
  if (donation.campaign && isFullRefund) {
    await prisma.donation_campaigns.update({
      where: { slug: donation.campaign },
      data: {
        totalRaised: { decrement: donation.amount },
        donorCount: { decrement: 1 },
      },
    });
  }

  console.log(`Charge ${charge.id} refunded`);
}
