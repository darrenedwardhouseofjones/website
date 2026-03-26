import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getPortalSyncService } from "@/lib/services/portal-sync-service";
import { isPortalConfigured } from "@/lib/services/portal-client-service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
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

    const { memberId } = await params;

    // Check if portal is configured
    if (!isPortalConfigured()) {
      return NextResponse.json(
        { error: "Portal integration not configured" },
        { status: 400 }
      );
    }

    // Get the member with photo
    const member = await prisma.ambassadorProfile.findUnique({
      where: { id: memberId },
      include: {
        photo: true,
      },
    });

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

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
        console.error(`Failed to fetch photo for member ${member.id}:`, photoError);
      }
    }

    // Sync to portal
    const portalSyncService = getPortalSyncService();
    const result = await portalSyncService.syncToPortal(memberId, photoBase64);

    if (result.success) {
      return NextResponse.json({
        success: true,
        peaceAmbassadorNumber: result.peaceAmbassadorNumber,
        portalUserId: result.portalUserId,
      });
    } else {
      return NextResponse.json(
        { error: result.error || "Failed to sync to portal" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Error retrying portal sync:", error);
    return NextResponse.json(
      { error: "Failed to retry portal sync" },
      { status: 500 }
    );
  }
}
