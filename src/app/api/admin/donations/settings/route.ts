import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import { validateBody } from "@/lib/validations";
import { paymentSettingsSchema } from "@/lib/validations/schemas";

// GET /api/admin/donations/settings - Get payment settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const settings = await PaymentSettingsService.getSettings();

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error fetching payment settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment settings" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/donations/settings - Update payment settings
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Validate request body with Zod
    const validation = await validateBody(request, paymentSettingsSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    // Update settings with validated data
    const settings = await PaymentSettingsService.updateSettings({
      // Stripe
      stripeEnabled: data.stripeEnabled,
      stripeTestMode: data.stripeTestMode,
      stripePublishableKey: data.stripePublishableKey,
      stripeSecretKey: data.stripeSecretKey,
      stripeWebhookSecret: data.stripeWebhookSecret,
      // PayPal
      paypalEnabled: data.paypalEnabled,
      paypalTestMode: data.paypalTestMode,
      paypalClientId: data.paypalClientId,
      paypalClientSecret: data.paypalClientSecret,
      // Bank Transfer
      bankTransferEnabled: data.bankTransferEnabled,
      bankCountry: data.bankCountry,
      bankName: data.bankName,
      bankAccountName: data.bankAccountName,
      bankAccountNumber: data.bankAccountNumber,
      bankRoutingNumber: data.bankRoutingNumber,
      bankInstructions: data.bankInstructions,
      // General
      defaultCurrency: data.defaultCurrency,
      minDonationAmount: data.minDonationAmount,
      suggestedAmounts: data.suggestedAmounts?.join(","),
      // Receipts
      sendReceiptEmails: data.sendReceiptEmails,
      receiptFromName: data.receiptFromName,
      receiptFromEmail: data.receiptFromEmail,
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error updating payment settings:", error);
    return NextResponse.json(
      { error: "Failed to update payment settings" },
      { status: 500 }
    );
  }
}
