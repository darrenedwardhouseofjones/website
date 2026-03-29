/**
 * Portal Sync Service
 *
 * Handles syncing ambassador data to the portal after payment confirmation.
 * Manages the complete flow from payment → portal sync → update local record.
 */

import { prisma } from '@/lib/prisma';
import { getPortalClient, isPortalConfigured } from './portal-client-service';
import type { PortalRegistrationResponse } from './portal-client-service';
import { encryptEmail } from './email-encryption-service';

// Cached country code → portal ID mapping (fetched from portal API)
let countryCache: Record<string, string> | null = null;
let countryCacheExpiry = 0;
const COUNTRY_CACHE_TTL = 3600000; // 1 hour

/**
 * Look up the portal's numeric country ID from an ISO country code.
 * Fetches and caches the portal's country list dynamically.
 */
async function getPortalCountryId(countryCode: string): Promise<string> {
  const code = countryCode.toUpperCase();

  // Return cached if fresh
  if (countryCache && Date.now() < countryCacheExpiry) {
    return countryCache[code] || '2'; // Default to US
  }

  try {
    const portalUrl = process.env.PORTAL_API_URL || 'http://localhost:3001';
    const res = await fetch(`${portalUrl}/api/locations/countries`);
    if (res.ok) {
      const data = await res.json() as { countries: Array<{ id: number; code: string }> };
      countryCache = {};
      for (const c of data.countries) {
        countryCache[c.code.toUpperCase()] = String(c.id);
      }
      countryCacheExpiry = Date.now() + COUNTRY_CACHE_TTL;
    }
  } catch {
    // Fallback: use cache if available, even if stale
    if (!countryCache) {
      countryCache = { US: '2' }; // Minimal fallback
    }
  }

  return countryCache?.[code] || '2'; // Default to US if not found
}
import { sendEmail, generateWelcomeEmail } from '@/lib/email';

export type PortalSyncStatus = 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';

export interface PortalSyncResult {
  success: boolean;
  peaceAmbassadorNumber?: string;
  portalUserId?: string;
  error?: string;
  duplicate?: boolean; // True if this was an existing user
  duplicateField?: string; // Field that matched (email, phone, etc.)
}

/**
 * Portal Sync Service
 *
 * Handles the sync of ambassador data to the portal.
 */
export class PortalSyncService {
  /**
   * Sync an ambassador profile to the portal
   *
   * This should be called AFTER payment is confirmed.
   * It will:
   * 1. Update status to SYNCING
   * 2. Call portal API with user data
   * 3. Update local record with PA number
   * 4. Encrypt email before storing
   *
   * @param profileId - Ambassador ID
   * @param photoBase64 - Base64 encoded photo (data URI)
   * @returns Sync result with PA number if successful
   */
  async syncToPortal(profileId: string, photoBase64?: string): Promise<PortalSyncResult> {
    // Check if portal is configured
    if (!isPortalConfigured()) {
      console.warn(`Portal sync skipped for ${profileId}: Portal not configured`);
      return {
        success: false,
        error: 'Portal integration not configured',
      };
    }

    try {
      // 1. Get the profile
      const profile = await prisma.ambassadors.findUnique({
        where: { id: profileId },
        include: {
          ambassador_registrations: {
            include: {
              ambassador_packages: true,
            },
          },
        },
      });

      if (!profile) {
        return { success: false, error: 'Profile not found' };
      }

      // 2. Check if already synced
      if (profile.portalSyncStatus === 'SYNCED' && profile.peaceAmbassadorNumber) {
        console.log(`Profile ${profileId} already synced with PA# ${profile.peaceAmbassadorNumber}`);
        return {
          success: true,
          peaceAmbassadorNumber: profile.peaceAmbassadorNumber,
          portalUserId: profile.portalUserId || undefined,
        };
      }

      // 3. Update status to SYNCING
      await prisma.ambassadors.update({
        where: { id: profileId },
        data: {
          portalSyncStatus: 'SYNCING',
          updatedAt: new Date(),
        },
      });

      // 4. Prepare portal registration data
      // Portal uses numeric country IDs - look up from portal's country API
      const portalCountryId = await getPortalCountryId(profile.country);

      const portalData = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        dateOfBirth: profile.dateOfBirth.toISOString().split('T')[0], // YYYY-MM-DD
        country: {
          id: portalCountryId,
        },
        photoBase64: photoBase64 || '',
        email: profile.email,
      };

      // 5. Call portal API
      console.log(`Syncing profile ${profileId} to portal...`, JSON.stringify({ firstName: portalData.firstName, lastName: portalData.lastName, country: portalData.country, hasPhoto: !!portalData.photoBase64, photoLength: portalData.photoBase64?.length }));
      const portalClient = getPortalClient();
      const response = await portalClient.registerUser(portalData);

      // 6. Handle response
      if (!response.success) {
        console.error(`Portal sync failed for ${profileId}:`, JSON.stringify(response));
        return await this.handleSyncFailure(profileId, response.error || 'Portal registration failed');
      }

      // 7. Encrypt email for storage
      const encryptedEmail = encryptEmail(profile.email);

      // 8. Update profile with portal data
      await prisma.ambassadors.update({
        where: { id: profileId },
        data: {
          email: encryptedEmail.email,
          emailIv: encryptedEmail.iv,
          emailAuthTag: encryptedEmail.authTag,
          peaceAmbassadorNumber: response.peaceAmbassadorNumber,
          portalUserId: response.userId,
          portalSyncedAt: new Date(),
          portalSyncStatus: 'SYNCED',
          portalSyncError: null,
          updatedAt: new Date(),
        },
      });

      console.log(`Profile ${profileId} synced successfully. PA#: ${response.peaceAmbassadorNumber}${response.duplicate ? ' (existing user)' : ''}`);

      // 9. Send welcome email with PA number
      try {
        // Decrypt email for sending
        const { decryptEmail } = await import('./email-encryption-service');
        const decryptedEmail = decryptEmail(encryptedEmail.email, encryptedEmail.iv, encryptedEmail.authTag);

        if (decryptedEmail && response.peaceAmbassadorNumber) {
          const { subject, html } = generateWelcomeEmail({
            firstName: profile.firstName,
            lastName: profile.lastName,
            ambassadorId: profile.ambassadorId,
            package: profile.ambassador_registrations?.ambassador_packages?.name || 'Peace Ambassador',
            peaceAmbassadorNumber: response.peaceAmbassadorNumber,
          });

          await sendEmail({
            to: decryptedEmail,
            subject,
            html,
          });

          console.log(`Welcome email sent to ${decryptedEmail} with PA# ${response.peaceAmbassadorNumber}`);
        }
      } catch (emailError) {
        // Don't fail sync if email fails
        console.error(`Failed to send welcome email for ${profileId}:`, emailError);
      }

      return {
        success: true,
        peaceAmbassadorNumber: response.peaceAmbassadorNumber,
        portalUserId: response.userId,
        duplicate: response.duplicate,
        duplicateField: response.duplicateField,
      };
    } catch (error) {
      console.error(`Portal sync error for ${profileId}:`, error);
      return await this.handleSyncFailure(
        profileId,
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  /**
   * Handle sync failure - update status and increment retry count
   */
  private async handleSyncFailure(profileId: string, error: string): Promise<PortalSyncResult> {
    try {
      const profile = await prisma.ambassadors.findUnique({
        where: { id: profileId },
        select: { portalSyncRetries: true },
      });

      await prisma.ambassadors.update({
        where: { id: profileId },
        data: {
          portalSyncStatus: 'FAILED',
          portalSyncError: error,
          portalSyncRetries: (profile?.portalSyncRetries || 0) + 1,
          updatedAt: new Date(),
        },
      });
    } catch (updateError) {
      console.error(`Failed to update sync status for ${profileId}:`, updateError);
    }

    return { success: false, error };
  }

  /**
   * Retry failed syncs
   *
   * @param maxRetries - Maximum number of retries to attempt
   * @param photoBase64Map - Map of profileId to photoBase64
   */
  async retryFailedSyncs(
    maxRetries: number = 5,
    photoBase64Map: Map<string, string> = new Map()
  ): Promise<{ processed: number; succeeded: number; failed: number }> {
    const failedProfiles = await prisma.ambassadors.findMany({
      where: {
        portalSyncStatus: 'FAILED',
        portalSyncRetries: { lt: maxRetries },
      },
      select: {
        id: true,
        portalSyncRetries: true,
      },
    });

    let processed = 0;
    let succeeded = 0;
    let failed = 0;

    for (const profile of failedProfiles) {
      processed++;
      const photoBase64 = photoBase64Map.get(profile.id);
      const result = await this.syncToPortal(profile.id, photoBase64);

      if (result.success) {
        succeeded++;
      } else {
        failed++;
      }
    }

    console.log(`Retry batch complete: ${succeeded} succeeded, ${failed} failed of ${processed} processed`);

    return { processed, succeeded, failed };
  }

  /**
   * Get profiles pending sync
   */
  async getPendingSyncs(limit: number = 50): Promise<Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
  }>> {
    return prisma.ambassadors.findMany({
      where: {
        portalSyncStatus: 'PENDING',
        isVerified: true,
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        createdAt: true,
      },
    });
  }

  /**
   * Get sync statistics
   */
  async getSyncStats(): Promise<{
    pending: number;
    syncing: number;
    synced: number;
    failed: number;
  }> {
    const [pending, syncing, synced, failed] = await Promise.all([
      prisma.ambassadors.count({ where: { portalSyncStatus: 'PENDING' } }),
      prisma.ambassadors.count({ where: { portalSyncStatus: 'SYNCING' } }),
      prisma.ambassadors.count({ where: { portalSyncStatus: 'SYNCED' } }),
      prisma.ambassadors.count({ where: { portalSyncStatus: 'FAILED' } }),
    ]);

    return { pending, syncing, synced, failed };
  }
}

// Singleton instance
let portalSyncServiceInstance: PortalSyncService | null = null;

/**
 * Get the portal sync service instance
 */
export function getPortalSyncService(): PortalSyncService {
  if (!portalSyncServiceInstance) {
    portalSyncServiceInstance = new PortalSyncService();
  }
  return portalSyncServiceInstance;
}
