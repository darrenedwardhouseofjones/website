import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "./payment-settings-service";
import type { payment_settings } from "@/generated/prisma/client";

interface PayPalAccessToken {
  access_token: string;
  expires_in: number;
}

interface PayPalOrder {
  id: string;
  status: string;
  links: Array<{
    href: string;
    rel: string;
    method: string;
  }>;
}

export class PayPalService {
  private static async getBaseUrl(settings: payment_settings): Promise<string> {
    return settings.paypalTestMode
      ? "https://api-m.sandbox.paypal.com"
      : "https://api-m.paypal.com";
  }

  private static async getAccessToken(settings: payment_settings): Promise<string> {
    if (!settings.paypalClientId || !settings.paypalClientSecret) {
      throw new Error("PayPal credentials not configured");
    }

    const baseUrl = await this.getBaseUrl(settings);
    const auth = Buffer.from(
      `${settings.paypalClientId}:${settings.paypalClientSecret}`
    ).toString("base64");

    const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      throw new Error("Failed to get PayPal access token");
    }

    const data = (await response.json()) as PayPalAccessToken;
    return data.access_token;
  }

  /**
   * Create a PayPal order for donation
   */
  static async createOrder(params: {
    amount: number; // in cents
    currency: string;
    email: string;
    name?: string;
    donationId: string;
    donationType: "ONE_TIME" | "MONTHLY" | "YEARLY";
  }): Promise<PayPalOrder> {
    const settings = await PaymentSettingsService.getSettings();

    if (!settings.paypalEnabled) {
      throw new Error("PayPal is not enabled");
    }

    const accessToken = await this.getAccessToken(settings);
    const baseUrl = await this.getBaseUrl(settings);

    const amountInDollars = (params.amount / 100).toFixed(2);
    const currency = params.currency.toUpperCase();

    // Build order payload
    const orderData: Record<string, unknown> = {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: params.donationId,
          description: `Donation to New World Alliances`,
          amount: {
            currency_code: currency,
            value: amountInDollars,
          },
        },
      ],
      payer: {
        email_address: params.email,
        name: params.name
          ? {
              given_name: params.name.split(" ")[0],
              surname: params.name.split(" ").slice(1).join(" ") || "",
            }
          : undefined,
      },
      application_context: {
        brand_name: "New World Alliances",
        user_action: "PAY_NOW",
        return_url: `${process.env.NEXTAUTH_URL}/donate/thank-you?donation=${params.donationId}`,
        cancel_url: `${process.env.NEXTAUTH_URL}/donate?cancelled=true`,
      },
    };

    const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": params.donationId,
      },
      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to create PayPal order: ${error}`);
    }

    return response.json();
  }

  /**
   * Capture a PayPal order
   */
  static async captureOrder(orderId: string): Promise<PayPalOrder> {
    const settings = await PaymentSettingsService.getSettings();

    if (!settings.paypalEnabled) {
      throw new Error("PayPal is not enabled");
    }

    const accessToken = await this.getAccessToken(settings);
    const baseUrl = await this.getBaseUrl(settings);

    const response = await fetch(
      `${baseUrl}/v2/checkout/orders/${orderId}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to capture PayPal order: ${error}`);
    }

    return response.json();
  }

  /**
   * Get order details
   */
  static async getOrder(orderId: string): Promise<PayPalOrder> {
    const settings = await PaymentSettingsService.getSettings();

    if (!settings.paypalEnabled) {
      throw new Error("PayPal is not enabled");
    }

    const accessToken = await this.getAccessToken(settings);
    const baseUrl = await this.getBaseUrl(settings);

    const response = await fetch(`${baseUrl}/v2/checkout/orders/${orderId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get PayPal order: ${error}`);
    }

    return response.json();
  }

  /**
   * Verify webhook signature (simplified - for production, use proper verification)
   */
  static async verifyWebhook(
    headers: Record<string, string>,
    body: string
  ): Promise<boolean> {
    // In production, implement proper PayPal webhook signature verification
    // https://developer.paypal.com/api/rest/webhooks/rest/#verify-webhook-signature
    return true;
  }
}
