import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getPortalSyncService } from "@/lib/services/portal-sync-service";
import { isPortalConfigured } from "@/lib/services/portal-client-service";

/**
 * Test endpoint to simulate payment success and trigger portal sync
 *
 * POST /api/admin/ambassadors/test-sync
 * Body: { registrationId: string }
 *
 * This bypasses payment and directly syncs to portal for testing.
 */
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

    // Check if portal is configured
    if (!isPortalConfigured()) {
      return NextResponse.json({
        error: "Portal not configured",
        hint: "Set PORTAL_API_URL, PORTAL_API_KEY, and PORTAL_SECRET_KEY in .env",
        configured: false,
      }, { status: 400 });
    }

    const body = await request.json();
    const { registrationId } = body;

    if (!registrationId) {
      return NextResponse.json(
        { error: "registrationId is required" },
        { status: 400 }
      );
    }

    // Get the registration with members
    const registration = await prisma.ambassadorRegistration.findUnique({
      where: { id: registrationId },
      include: {
        package: true,
        members: {
          include: {
            photo: true,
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

    // Simulate payment success if not already paid
    if (registration.paymentStatus !== "COMPLETED") {
      await prisma.ambassadorRegistration.update({
        where: { id: registrationId },
        data: {
          paymentStatus: "COMPLETED",
          paidAt: new Date(),
          paymentMethod: "TEST",
        },
      });
      console.log(`[TEST] Marked registration ${registrationId} as paid`);
    }

    // Sync each member to portal
    const results = [];
    const portalSyncService = getPortalSyncService();

    for (const member of registration.members) {
      console.log(`[TEST] Syncing member ${member.id} to portal...`);

      // Get photo base64 if available
      let photoBase64: string | undefined;
      if (member.photo?.base64Data) {
        photoBase64 = member.photo.base64Data;
      } else if (member.photo?.url) {
        try {
          const photoResponse = await fetch(member.photo.url);
          const photoBuffer = await photoResponse.arrayBuffer();
          const base64 = Buffer.from(photoBuffer).toString('base64');
          const mimeType = member.photo.mimeType || 'image/jpeg';
          photoBase64 = `data:${mimeType};base64,${base64}`;
        } catch (photoError) {
          console.error(`[TEST] Failed to fetch photo for member ${member.id}:`, photoError);
        }
      }

      const result = await portalSyncService.syncToPortal(member.id, photoBase64);

      results.push({
        memberId: member.id,
        memberName: `${member.firstName} ${member.lastName}`,
        email: member.email,
        ...result,
      });
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      message: `Synced ${successCount}/${results.length} members to portal`,
      registrationId,
      orderNumber: registration.orderNumber,
      results,
      summary: {
        total: results.length,
        succeeded: successCount,
        failed: failCount,
      },
    });
  } catch (error) {
    console.error("[TEST] Error in test sync:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Test sync failed" },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to check portal configuration status
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const configured = isPortalConfigured();

    return NextResponse.json({
      configured,
      portalUrl: configured ? process.env.PORTAL_API_URL : null,
      hasApiKey: !!process.env.PORTAL_API_KEY,
      hasSecretKey: !!process.env.PORTAL_SECRET_KEY,
      hasEncryptionKey: !!process.env.EMAIL_ENCRYPTION_KEY,
    });
  } catch (error) {
    console.error("Error checking portal config:", error);
    return NextResponse.json(
      { error: "Failed to check configuration" },
      { status: 500 }
    );
  }
}
