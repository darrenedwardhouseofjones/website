import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/donations/confirm - Confirm a donation (for PayPal and Bank Transfer)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { donationId, paymentMethod, paypalOrderId } = body;

    // Find the donation
    const donation = await prisma.siteDonation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      return NextResponse.json(
        { error: "Donation not found" },
        { status: 404 }
      );
    }

    if (donation.status !== "PENDING") {
      return NextResponse.json(
        { error: "Donation is not in pending state" },
        { status: 400 }
      );
    }

    // For PayPal, verify the capture
    if (paymentMethod === "PAYPAL" && paypalOrderId) {
      // PayPal capture is handled by the webhook or client-side
      // Here we just update the status
      await prisma.siteDonation.update({
        where: { id: donationId },
        data: {
          status: "SUCCEEDED",
          processedAt: new Date(),
          paypalOrderId,
        },
      });
    }

    // For bank transfer, mark as pending verification
    if (paymentMethod === "BANK_TRANSFER") {
      await prisma.siteDonation.update({
        where: { id: donationId },
        data: {
          status: "PROCESSING", // Awaiting manual verification
        },
      });
    }

    // Update campaign stats if applicable
    if (donation.campaign) {
      await prisma.donationCampaign.update({
        where: { slug: donation.campaign },
        data: {
          totalRaised: {
            increment: donation.amount,
          },
          donorCount: {
            increment: 1,
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      donation: {
        id: donation.id,
        status: donation.status,
      },
    });
  } catch (error) {
    console.error("Error confirming donation:", error);
    return NextResponse.json(
      { error: "Failed to confirm donation" },
      { status: 500 }
    );
  }
}
