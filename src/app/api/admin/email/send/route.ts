import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { NotificationService } from "@/lib/services/notification-service";
import { validateBody } from "@/lib/validations";
import { adminEmailSendSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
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
    const validation = await validateBody(request, adminEmailSendSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const data = validation.data;

    switch (data.type) {
      case "welcome": {
        const registration = await prisma.ambassador_registrations.findUnique({
          where: { id: data.registrationId },
          include: {
            ambassador_packages: { select: { name: true } },
            ambassadors: {
              select: {
                id: true,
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
          package: registration.ambassador_packages,
          members: registration.ambassadors.map(a => ({
            ambassadorId: a.id,
            firstName: a.firstName,
            lastName: a.lastName,
            email: a.email,
          })),
          totalAmount: Number(registration.totalAmount),
          currency: registration.currency,
          payItForwardQty: registration.payItForwardQty,
        });

        return NextResponse.json({ success: true, result });
      }

      case "payment-confirmation": {
        const registration = await prisma.ambassador_registrations.findUnique({
          where: { id: data.registrationId },
          include: {
            ambassador_packages: { select: { name: true } },
            ambassadors: {
              select: {
                id: true,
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
          package: registration.ambassador_packages,
          members: registration.ambassadors.map(a => ({
            ambassadorId: a.id,
            firstName: a.firstName,
            lastName: a.lastName,
            email: a.email,
          })),
          totalAmount: Number(registration.totalAmount),
          currency: registration.currency,
          payItForwardQty: registration.payItForwardQty,
        });

        return NextResponse.json({ success: true, result });
      }

      case "hardship-status": {
        const hardship = await prisma.hardship_applications.findUnique({
          where: { id: data.hardshipId },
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
          email: data.email,
          status: data.status,
          notes: data.notes,
        });

        return NextResponse.json({ success: true, result });
      }

      default:
        // TypeScript exhaustiveness check
        const _exhaustive: never = data;
        return NextResponse.json(
          { error: `Invalid email type: ${JSON.stringify(_exhaustive)}` },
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
