import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const registration = await prisma.ambassadorRegistration.findUnique({
      where: { id },
      include: {
        package: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            adults: true,
            children: true,
          },
        },
        members: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            dateOfBirth: true,
            country: true,
            photoUrl: true,
            status: true,
            isVerified: true,
            peaceAmbassadorNumber: true,
            portalSyncStatus: true,
            portalSyncError: true,
            portalSyncedAt: true,
          },
        },
      },
    });

    if (!registration) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    const formatted = {
      id: registration.id,
      orderNumber: registration.orderNumber,
      totalAmount: Number(registration.totalAmount),
      currency: registration.currency,
      paymentStatus: registration.paymentStatus,
      paymentMethod: registration.paymentMethod,
      stripePaymentId: registration.stripePaymentId,
      paypalOrderId: registration.paypalOrderId,
      payItForwardQty: registration.payItForwardQty,
      payItForwardAmt: Number(registration.payItForwardAmt),
      createdAt: registration.createdAt.toISOString(),
      paidAt: registration.paidAt?.toISOString() || null,
      package: registration.package,
      members: registration.members.map((m) => ({
        ...m,
        dateOfBirth: m.dateOfBirth.toISOString(),
      })),
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Failed to fetch registration:", error);
    return NextResponse.json(
      { error: "Failed to fetch registration" },
      { status: 500 }
    );
  }
}
