import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { NotificationService } from "@/lib/services/notification-service";

export async function POST(request: NextRequest) {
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
    const { type, registrationId, hardshipId, email, status, notes } = body;

    switch (type) {
      case "welcome": {
        if (!registrationId) {
          return NextResponse.json(
            { error: "Registration ID required" },
            { status: 400 }
          );
        }

        const registration = await prisma.ambassadorRegistration.findUnique({
          where: { id: registrationId },
          include: {
            package: { select: { name: true } },
            members: {
              select: {
                ambassadorId: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        });

        if (!registration) {
          return NextResponse.json(
            { error: "Registration not found" },
            { status: 404 }
          );
        }

        const result = await NotificationService.sendWelcomeEmail({
          id: registration.id,
          orderNumber: registration.orderNumber,
          package: registration.package,
          members: registration.members,
          totalAmount: Number(registration.totalAmount),
          currency: registration.currency,
          payItForwardQty: registration.payItForwardQty,
        });

        return NextResponse.json({ success: true, result });
      }

      case "payment-confirmation": {
        if (!registrationId) {
          return NextResponse.json(
            { error: "Registration ID required" },
            { status: 400 }
          );
        }

        const registration = await prisma.ambassadorRegistration.findUnique({
          where: { id: registrationId },
          include: {
            package: { select: { name: true } },
            members: {
              select: {
                ambassadorId: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        });

        if (!registration) {
          return NextResponse.json(
            { error: "Registration not found" },
            { status: 404 }
          );
        }

        const result = await NotificationService.sendPaymentConfirmation({
          id: registration.id,
          orderNumber: registration.orderNumber,
          package: registration.package,
          members: registration.members,
          totalAmount: Number(registration.totalAmount),
          currency: registration.currency,
          payItForwardQty: registration.payItForwardQty,
        });

        return NextResponse.json({ success: true, result });
      }

      case "hardship-status": {
        if (!email || !status) {
          return NextResponse.json(
            { error: "Email and status required" },
            { status: 400 }
          );
        }

        const hardship = await prisma.hardshipApplication.findUnique({
          where: { id: hardshipId },
        });

        if (!hardship) {
          return NextResponse.json(
            { error: "Hardship application not found" },
            { status: 404 }
          );
        }

        const result = await NotificationService.sendHardshipStatusUpdate({
          firstName: hardship.firstName,
          lastName: hardship.lastName,
          email: hardship.email,
          status: status as "approved" | "declined",
          notes,
        });

        return NextResponse.json({ success: true, result });
      }

      default:
        return NextResponse.json(
          { error: "Invalid email type" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Failed to send email:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}
