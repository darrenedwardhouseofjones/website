import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StripeService } from "@/lib/services/stripe-service";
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
  const donationId = paymentIntent.metadata.donationId;

  if (!donationId) {
    console.error("No donationId in payment intent metadata");
    return;
  }

  // Update donation status
  const donation = await prisma.siteDonation.update({
    where: { id: donationId },
    data: {
      status: "SUCCEEDED",
      stripeChargeId: paymentIntent.latest_charge as string,
      processedAt: new Date(),
    },
  });

  // Update campaign stats if applicable
  if (donation.campaign) {
    await prisma.donationCampaign.update({
      where: { slug: donation.campaign },
      data: {
        totalRaised: { increment: donation.amount },
        donorCount: { increment: 1 },
      },
    });
  }

  console.log(`Donation ${donationId} succeeded`);
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const donationId = paymentIntent.metadata.donationId;

  if (!donationId) return;

  await prisma.siteDonation.update({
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

  await prisma.siteDonation.update({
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

  await prisma.siteDonation.update({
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

  await prisma.siteDonation.update({
    where: { id: donationId },
    data: {
      subscriptionStatus: "CANCELLED",
    },
  });

  console.log(`Subscription ${subscription.id} cancelled`);
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // Handle recurring payment success
  if (!invoice.subscription) return;

  const subscription = await prisma.siteDonation.findFirst({
    where: { stripeSubscriptionId: invoice.subscription as string },
  });

  if (!subscription) return;

  // Create a new donation record for the recurring payment
  await prisma.siteDonation.create({
    data: {
      amount: invoice.amount_paid,
      currency: invoice.currency.toUpperCase(),
      donationType: subscription.donationType,
      paymentMethod: "STRIPE",
      stripeSubscriptionId: invoice.subscription as string,
      stripeCustomerId: invoice.customer as string,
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
    await prisma.donationCampaign.update({
      where: { slug: subscription.campaign },
      data: {
        totalRaised: { increment: invoice.amount_paid },
        donorCount: { increment: 1 },
      },
    });
  }

  console.log(`Invoice ${invoice.id} paid for subscription ${invoice.subscription}`);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  await prisma.siteDonation.updateMany({
    where: { stripeSubscriptionId: invoice.subscription as string },
    data: {
      subscriptionStatus: "PAST_DUE",
    },
  });

  console.log(`Invoice ${invoice.id} payment failed`);
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  const paymentIntentId = charge.payment_intent as string;

  if (!paymentIntentId) return;

  const donation = await prisma.siteDonation.findFirst({
    where: { stripePaymentIntentId: paymentIntentId },
  });

  if (!donation) return;

  const isFullRefund = charge.amount_refunded === charge.amount;

  await prisma.siteDonation.update({
    where: { id: donation.id },
    data: {
      status: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
      refundedAt: new Date(),
    },
  });

  // Update campaign stats
  if (donation.campaign && isFullRefund) {
    await prisma.donationCampaign.update({
      where: { slug: donation.campaign },
      data: {
        totalRaised: { decrement: donation.amount },
        donorCount: { decrement: 1 },
      },
    });
  }

  console.log(`Charge ${charge.id} refunded`);
}
