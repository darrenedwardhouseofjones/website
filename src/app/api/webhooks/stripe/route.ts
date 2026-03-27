import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StripeService } from "@/lib/services/stripe-service";
import { getPortalSyncService } from "@/lib/services/portal-sync-service";
import { isPortalConfigured } from "@/lib/services/portal-client-service";
import type Stripe from "stripe";

// Helper to check if portal is configured
function isPortalSyncEnabled(): boolean {
  return isPortalConfigured();
}

// Get the portal sync service safely
function getPortalSync() {
  if (!isPortalConfigured()) return null;
  return getPortalSyncService();
}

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

  // Update registration status and create Pay It Forward credits
  const registration = await prisma.$transaction(async (tx) => {
    // Update registration
    const reg = await tx.ambassador_registrations.update({
      where: { id: registrationId },
      data: {
        paymentStatus: "COMPLETED",
        stripePaymentId: paymentIntent.id,
        paidAt: new Date(),
      },
      include: {
        ambassadors: true,
        ambassador_packages: true,
      },
    });

    // Generate ambassador IDs for members
    for (const member of reg.ambassadors) {
      const ambassadorId = `AMB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      await tx.ambassadors.update({
        where: { id: member.id },
        data: {
          ambassadorId,
          isVerified: true,
        },
      });
    }

    // Create Pay It Forward credits with package information
    if (selections.length > 0) {
      const creditPromises = [];
      for (const selection of selections) {
        for (let i = 0; i < selection.quantity; i++) {
          creditPromises.push(
            tx.pay_it_forward_credits.create({
              data: {
                id: crypto.randomUUID(),
                registrationId: reg.id,
                packageId: selection.packageId,
                amount: selection.price,
                currency: reg.currency,
                status: "AVAILABLE",
                updatedAt: new Date(),
              },
            })
          );
        }
      }
      await Promise.all(creditPromises);
    }

    return reg;
  });

  console.log(`Ambassador registration ${registrationId} payment succeeded`);

  // Sync members to portal (after transaction completes)
  if (isPortalConfigured()) {
    const portalSyncService = getPortalSyncService();

    for (const member of registration.ambassadors) {
      try {
        // Get photo base64 if available
        let photoBase64: string | undefined;
        if (member.photoUrl) {
          try {
            const photoResponse = await fetch(member.photoUrl);
            const photoBuffer = await photoResponse.arrayBuffer();
            const base64 = Buffer.from(photoBuffer).toString('base64');
            photoBase64 = `data:image/jpeg;base64,${base64}`;
          } catch (photoError) {
            console.error(`Failed to fetch photo for member ${member.id}:`, photoError);
          }
        }

        // Sync to portal
        const syncResult = await portalSyncService.syncToPortal(member.id, photoBase64);

        if (syncResult.success) {
          console.log(`Member ${member.id} synced to portal. PA#: ${syncResult.peaceAmbassadorNumber}`);
        } else {
          console.error(`Failed to sync member ${member.id} to portal:`, syncResult.error);
        }
      } catch (error) {
        console.error(`Portal sync error for member ${member.id}:`, error);
        // Don't fail the whole process - sync will be retried
      }
    }
  } else {
    console.log(`Portal not configured - skipping sync for registration ${registrationId}`);
  }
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
