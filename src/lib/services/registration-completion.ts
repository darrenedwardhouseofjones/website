import { prisma } from "@/lib/prisma";
import { getPortalSyncService } from "@/lib/services/portal-sync-service";
import { isPortalConfigured } from "@/lib/services/portal-client-service";
import { getPresignedUrl } from "@/lib/storage/minio";

interface CompleteRegistrationOptions {
  /** If true, also create Pay It Forward credits from selections */
  payItForwardSelections?: Array<{
    packageId: string;
    quantity: number;
    price: number;
    name: string;
  }>;
  /** Optional stripe payment ID if payment was via Stripe */
  stripePaymentId?: string;
}

/**
 * Shared function to complete an ambassador registration.
 * Called from both Stripe webhook (paid) and register API ($0/hardship).
 *
 * 1. Updates paymentStatus to COMPLETED
 * 2. Generates ambassador IDs for all members
 * 3. Sets isVerified = true
 * 4. Triggers portal sync for each member
 * 5. Optionally creates Pay It Forward credits
 */
export async function completeRegistration(
  registrationId: string,
  options: CompleteRegistrationOptions = {}
) {
  // Update registration status and generate ambassador IDs
  const registration = await prisma.$transaction(async (tx) => {
    const reg = await tx.ambassador_registrations.update({
      where: { id: registrationId },
      data: {
        paymentStatus: "COMPLETED",
        paidAt: new Date(),
        ...(options.stripePaymentId && {
          stripePaymentId: options.stripePaymentId,
        }),
      },
      include: {
        ambassadors: true,
        ambassador_packages: true,
      },
    });

    // Generate ambassador IDs and set verified for each member
    for (const member of reg.ambassadors) {
      const ambassadorId = `AMB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      await tx.ambassadors.update({
        where: { id: member.id },
        data: {
          ambassadorId,
          isVerified: true,
        },
      });
    }

    // Create Pay It Forward credits if provided
    if (options.payItForwardSelections && options.payItForwardSelections.length > 0) {
      const creditPromises = [];
      for (const selection of options.payItForwardSelections) {
        for (let i = 0; i < selection.quantity; i++) {
          creditPromises.push(
            tx.pay_it_forward_credits.create({
              data: {
                id: crypto.randomUUID(),
                registrationId: reg.id,
                packageId: selection.packageId,
                amount: selection.price,
                currency: reg.currency,
                status: "AVAILABLE",
                updatedAt: new Date(),
              },
            })
          );
        }
      }
      await Promise.all(creditPromises);
    }

    return reg;
  });

  // Sync members to portal (after transaction completes)
  await syncMembersToPortal(registration.ambassadors);

  return registration;
}

/**
 * Sync ambassador members to the portal
 */
async function syncMembersToPortal(
  members: Array<{ id: string; photoUrl: string | null; photoPath: string | null }>
) {
  if (!isPortalConfigured()) {
    console.log("Portal not configured - skipping sync");
    return;
  }

  const portalSyncService = getPortalSyncService();

  for (const member of members) {
    try {
      let photoBase64: string | undefined;

      // Try photoUrl first, then generate presigned URL from photoPath (MinIO)
      const photoSource = member.photoUrl
        || (member.photoPath ? await getPresignedUrl(member.photoPath, 300).catch(() => null) : null);

      if (photoSource) {
        try {
          const photoResponse = await fetch(photoSource);
          const photoBuffer = await photoResponse.arrayBuffer();
          const base64 = Buffer.from(photoBuffer).toString("base64");
          photoBase64 = `data:image/jpeg;base64,${base64}`;
        } catch (photoError) {
          console.error(`Failed to fetch photo for member ${member.id}:`, photoError);
        }
      }

      const syncResult = await portalSyncService.syncToPortal(member.id, photoBase64);

      if (syncResult.success) {
        console.log(`Member ${member.id} synced to portal. PA#: ${syncResult.peaceAmbassadorNumber}`);
      } else {
        console.error(`Failed to sync member ${member.id} to portal:`, syncResult.error);
      }
    } catch (error) {
      console.error(`Portal sync error for member ${member.id}:`, error);
    }
  }
}
