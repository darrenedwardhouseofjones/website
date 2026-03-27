import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "./payment-settings-service";
import type { payment_settings } from "@/generated/prisma/client";

export class StripeService {
  private static async getStripeClient(settings: payment_settings): Promise<Stripe | null> {
    if (!settings.stripeEnabled || !settings.stripeSecretKey) {
      return null;
    }

    return new Stripe(settings.stripeSecretKey, {
      apiVersion: "2026-02-25.clover",
    });
  }

  /**
   * Create a payment intent for a donation
   */
  static async createPaymentIntent(params: {
    amount: number; // in cents
    currency: string;
    email: string;
    name?: string;
    donationId: string;
    metadata?: Record<string, string>;
  }) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: params.amount,
      currency: params.currency.toLowerCase(),
      receipt_email: params.email,
      metadata: {
        donationId: params.donationId,
        email: params.email,
        name: params.name || "",
        ...params.metadata,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  }

  /**
   * Create a Stripe customer
   */
  static async createCustomer(params: { email: string; name?: string }) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    const customer = await stripe.customers.create({
      email: params.email,
      name: params.name,
    });

    return customer;
  }

  /**
   * Create a subscription for recurring donations
   */
  static async createSubscription(params: {
    amount: number; // in cents
    currency: string;
    email: string;
    name?: string;
    donationId: string;
    interval: "monthly" | "yearly";
  }) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    // Create or get customer
    let customer = await stripe.customers.list({
      email: params.email,
      limit: 1,
    });

    let customerId: string;
    if (customer.data.length > 0) {
      customerId = customer.data[0].id;
    } else {
      const newCustomer = await stripe.customers.create({
        email: params.email,
        name: params.name,
      });
      customerId = newCustomer.id;
    }

    // Create product and price for the donation
    const product = await stripe.products.create({
      name: `${params.interval === "monthly" ? "Monthly" : "Yearly"} Donation`,
      metadata: {
        donationId: params.donationId,
      },
    });

    const price = await stripe.prices.create({
      unit_amount: params.amount,
      currency: params.currency.toLowerCase(),
      recurring: {
        interval: params.interval === "monthly" ? "month" : "year",
      },
      product: product.id,
    });

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: price.id }],
      payment_behavior: "default_incomplete",
      payment_settings: {
        save_default_payment_method: "on_subscription",
      },
      expand: ["latest_invoice.payment_intent"],
      metadata: {
        donationId: params.donationId,
      },
    });

    const invoice = subscription.latest_invoice as Stripe.Invoice & {
      payment_intent?: Stripe.PaymentIntent;
    };
    const paymentIntent = invoice.payment_intent;

    return {
      subscriptionId: subscription.id,
      clientSecret: paymentIntent?.client_secret,
      customerId,
    };
  }

  /**
   * Retrieve a payment intent
   */
  static async retrievePaymentIntent(paymentIntentId: string) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    return stripe.paymentIntents.retrieve(paymentIntentId);
  }

  /**
   * Cancel a subscription
   */
  static async cancelSubscription(subscriptionId: string) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    return stripe.subscriptions.cancel(subscriptionId);
  }

  /**
   * Create a refund
   */
  static async createRefund(params: {
    paymentIntentId: string;
    amount?: number; // partial refund if specified
  }) {
    const settings = await PaymentSettingsService.getSettings();
    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    return stripe.refunds.create({
      payment_intent: params.paymentIntentId,
      amount: params.amount,
    });
  }

  /**
   * Verify webhook signature
   */
  static async verifyWebhookSignature(
    payload: string | Buffer,
    signature: string
  ): Promise<Stripe.Event> {
    const settings = await PaymentSettingsService.getSettings();

    if (!settings.stripeWebhookSecret) {
      throw new Error("Stripe webhook secret not configured");
    }

    const stripe = await this.getStripeClient(settings);

    if (!stripe) {
      throw new Error("Stripe is not enabled");
    }

    return stripe.webhooks.constructEvent(
      payload,
      signature,
      settings.stripeWebhookSecret
    );
  }
}
