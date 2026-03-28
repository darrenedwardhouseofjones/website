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

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const application = await prisma.hardship_applications.findUnique({
      where: { id },
      include: {
        ambassador_packages: { select: { id: true, name: true, price: true, currency: true } },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Resolve admin names for nominator/verifier/decliner
    const adminIds = [application.nominatedBy, application.verifiedBy, application.declinedBy].filter(Boolean) as string[];
    const admins = adminIds.length > 0
      ? await prisma.users.findMany({ where: { id: { in: adminIds } }, select: { id: true, name: true, email: true } })
      : [];
    const adminMap = new Map(admins.map((a) => [a.id, a]));

    // Resolve registration if linked
    let registration: { id: string; orderNumber: string } | null = null;
    if (application.registrationId) {
      const reg = await prisma.ambassador_registrations.findUnique({
        where: { id: application.registrationId },
        select: { id: true, orderNumber: true },
      });
      if (reg) registration = reg;
    }

    const formatted = {
      id: application.id,
      applicationNumber: application.applicationNumber,
      firstName: application.firstName,
      lastName: application.lastName,
      email: application.email,
      dateOfBirth: application.dateOfBirth.toISOString(),
      country: application.country,
      photoUrl: application.photoUrl,
      reason: application.reason,
      status: application.status,
      requestedPackage: application.ambassador_packages
        ? { id: application.ambassador_packages.id, name: application.ambassador_packages.name, price: application.ambassador_packages.price, currency: application.ambassador_packages.currency }
        : null,
      promoCode: application.promoCode,
      nominatedBy: application.nominatedBy ? adminMap.get(application.nominatedBy) || null : null,
      nominatedAt: application.nominatedAt?.toISOString() || null,
      verifiedBy: application.verifiedBy ? adminMap.get(application.verifiedBy) || null : null,
      verifiedAt: application.verifiedAt?.toISOString() || null,
      declinedBy: application.declinedBy ? adminMap.get(application.declinedBy) || null : null,
      declinedReason: application.declinedReason,
      declinedAt: null as string | null, // No declinedAt field in schema; computed from updatedAt
      magicLinkSentAt: application.magicLinkSentAt?.toISOString() || null,
      magicLinkExpiresAt: application.magicLinkExpiresAt?.toISOString() || null,
      magicLinkUsed: application.magicLinkUsed,
      completedAt: application.completedAt?.toISOString() || null,
      registration,
      createdAt: application.createdAt.toISOString(),
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Failed to fetch hardship application:", error);
    return NextResponse.json(
      { error: "Failed to fetch application" },
      { status: 500 }
    );
  }
}
