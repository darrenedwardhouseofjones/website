import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";

// GET /api/admin/donations/settings - Get payment settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin"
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
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.role.slug === "admin" || ur.role.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      // Stripe
      stripeEnabled,
      stripeTestMode,
      stripePublishableKey,
      stripeSecretKey,
      stripeWebhookSecret,
      // PayPal
      paypalEnabled,
      paypalTestMode,
      paypalClientId,
      paypalClientSecret,
      // Bank Transfer
      bankTransferEnabled,
      bankCountry,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankRoutingNumber,
      bankInstructions,
      // General
      defaultCurrency,
      minDonationAmount,
      suggestedAmounts,
      // Receipts
      sendReceiptEmails,
      receiptFromName,
      receiptFromEmail,
    } = body;

    const settings = await PaymentSettingsService.updateSettings({
      stripeEnabled,
      stripeTestMode,
      stripePublishableKey,
      stripeSecretKey,
      stripeWebhookSecret,
      paypalEnabled,
      paypalTestMode,
      paypalClientId,
      paypalClientSecret,
      bankTransferEnabled,
      bankCountry,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankRoutingNumber,
      bankInstructions,
      defaultCurrency,
      minDonationAmount,
      suggestedAmounts: Array.isArray(suggestedAmounts)
        ? suggestedAmounts.join(",")
        : suggestedAmounts,
      sendReceiptEmails,
      receiptFromName,
      receiptFromEmail,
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
