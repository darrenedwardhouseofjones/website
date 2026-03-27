import { prisma } from "@/lib/prisma";
import type { payment_settings } from "@/generated/prisma/client";
import { nanoid } from "nanoid";

// Default payment settings
const getDefaultSettings = () => ({
  id: nanoid(),
  stripeEnabled: false,
  stripeTestMode: true,
  stripePublishableKey: null,
  stripeSecretKey: null,
  stripeWebhookSecret: null,
  paypalEnabled: false,
  paypalTestMode: true,
  paypalClientId: null,
  paypalClientSecret: null,
  bankTransferEnabled: false,
  bankCountry: "NZ",
  bankName: null,
  bankAccountName: null,
  bankAccountNumber: null,
  bankRoutingNumber: null,
  bankInstructions: null,
  defaultCurrency: "USD",
  minDonationAmount: 100,
  suggestedAmounts: "1000,2500,5000,10000",
  sendReceiptEmails: true,
  receiptFromName: "New World Alliances",
  receiptFromEmail: "donations@newworldalliances.com",
  updatedAt: new Date(),
});

export class PaymentSettingsService {
  /**
   * Get payment settings (creates default if not exists)
   */
  static async getSettings(): Promise<payment_settings> {
    let settings = await prisma.payment_settings.findFirst();

    if (!settings) {
      settings = await prisma.payment_settings.create({
        data: getDefaultSettings(),
      });
    }

    return settings;
  }

  /**
   * Update payment settings
   */
  static async updateSettings(
    data: Partial<Omit<payment_settings, "id" | "createdAt" | "updatedAt">>
  ): Promise<payment_settings> {
    const existing = await this.getSettings();

    return prisma.payment_settings.update({
      where: { id: existing.id },
      data,
    });
  }

  /**
   * Get public payment settings (safe for frontend)
   */
  static async getPublicSettings() {
    const settings = await this.getSettings();

    return {
      // Stripe
      stripeEnabled: settings.stripeEnabled,
      stripeTestMode: settings.stripeTestMode,
      stripePublishableKey: settings.stripePublishableKey,

      // PayPal
      paypalEnabled: settings.paypalEnabled,
      paypalTestMode: settings.paypalTestMode,
      paypalClientId: settings.paypalClientId,

      // Bank Transfer
      bankTransferEnabled: settings.bankTransferEnabled,
      bankCountry: settings.bankCountry,
      bankName: settings.bankName,
      bankAccountName: settings.bankAccountName,
      bankAccountNumber: settings.bankAccountNumber,
      bankRoutingNumber: settings.bankRoutingNumber,
      bankInstructions: settings.bankInstructions,

      // General
      defaultCurrency: settings.defaultCurrency,
      minDonationAmount: settings.minDonationAmount,
      suggestedAmounts: settings.suggestedAmounts
        .split(",")
        .map((a) => parseInt(a.trim())),
    };
  }

  /**
   * Check if bank transfer is available for a country
   */
  static async isBankTransferAvailable(countryCode: string): Promise<boolean> {
    const settings = await this.getSettings();

    if (!settings.bankTransferEnabled) {
      return false;
    }

    // Bank transfer available only for the specified country
    return (
      settings.bankCountry?.toUpperCase() === countryCode.toUpperCase() ||
      settings.bankCountry === "*"
    );
  }

  /**
   * Get available payment methods for a country
   */
  static async getAvailablePaymentMethods(countryCode?: string) {
    const settings = await this.getSettings();

    const methods = [];

    if (settings.stripeEnabled) {
      methods.push("STRIPE");
    }

    if (settings.paypalEnabled) {
      methods.push("PAYPAL");
    }

    if (settings.bankTransferEnabled && countryCode) {
      const available = await this.isBankTransferAvailable(countryCode);
      if (available) {
        methods.push("BANK_TRANSFER");
      }
    }

    return methods;
  }
}
