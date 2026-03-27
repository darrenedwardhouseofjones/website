import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getPortalSyncService } from "@/lib/services/portal-sync-service";
import { isPortalConfigured } from "@/lib/services/portal-client-service";
import { validateBody } from "@/lib/validations";
import { cuidSchema } from "@/lib/validations/schemas";
import { z } from "zod";

// Schema for test-sync request
const testSyncSchema = z.object({
  registrationId: cuidSchema,
});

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

    // Check if portal is configured
    if (!isPortalConfigured()) {
      return NextResponse.json({
        error: "Portal not configured",
        hint: "Set PORTAL_API_URL, PORTAL_API_KEY, and PORTAL_SECRET_KEY in .env",
        configured: false,
      }, { status: 400 });
    }

    // Validate request body with Zod
    const validation = await validateBody(request, testSyncSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const { registrationId } = validation.data;

    // Get the registration with members
    const registration = await prisma.ambassador_registrations.findUnique({
      where: { id: registrationId },
      include: {
        ambassador_packages: true,
        ambassadors: true,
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
      await prisma.ambassador_registrations.update({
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

    for (const member of registration.ambassadors) {
      console.log(`[TEST] Syncing member ${member.id} to portal...`);

      // Get photo base64 if available
      let photoBase64: string | undefined;
      if (member.photoUrl) {
        try {
          const photoResponse = await fetch(member.photoUrl);
          const photoBuffer = await photoResponse.arrayBuffer();
          const base64 = Buffer.from(photoBuffer).toString('base64');
          photoBase64 = `data:image/jpeg;base64,${base64}`;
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
