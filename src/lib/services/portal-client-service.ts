/**
 * Portal Client Service
 *
 * Handles communication with the NWAAlliance portal for user registration.
 * Implements HMAC-SHA256 signing for secure server-to-server communication.
 */

import { createHmac } from 'node:crypto';

export interface PortalRegistrationData {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO 8601 format
  country: {
    id: string;
    regionId?: string;
    regionText?: string;
    cityId?: string;
  };
  photoBase64: string;
  email?: string;
  personalEmail?: string;
  phone?: string;
  mobile?: string;
  bio?: string;
}

export interface PortalRegistrationResponse {
  success: boolean;
  userId?: string;
  peaceAmbassadorNumber?: string;
  applicationId?: string;
  status?: 'pending' | 'approved';
  cardGenerated?: boolean;
  cardMessage?: string;
  error?: string;
  errors?: Record<string, string>;
  duplicate?: boolean; // True if existing user was found
  duplicateField?: string; // Field that matched (email, phone, etc.)
  duplicateMatchType?: string; // Type of match (exact, normalized, fuzzy)
  message?: string; // Additional message
}

export interface CheckDuplicateResponse {
  exists: boolean;
  userId?: string;
  peaceAmbassadorNumber?: string;
  userName?: string;
  error?: string;
}

export interface PortalClientConfig {
  apiUrl: string;
  apiKey: string;
  secretKey: string;
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
}

/**
 * Generate HMAC-SHA256 signature for portal API requests
 */
function generateSignature(secretKey: string, timestamp: number, body: string): string {
  const signingString = `${timestamp}.${body}`;
  const hmac = createHmac('sha256', secretKey);
  hmac.update(signingString);
  return hmac.digest('hex');
}

/**
 * Portal Client Service
 *
 * Handles secure communication with the NWAAlliance portal.
 */
export class PortalClientService {
  private config: Required<PortalClientConfig>;

  constructor(config: PortalClientConfig) {
    this.config = {
      timeout: 30000,
      maxRetries: 3,
      retryDelay: 1000,
      ...config,
    };
  }

  /**
   * Register a user with the portal
   *
   * @param data - User registration data
   * @returns Portal response with PA number
   */
  async registerUser(data: PortalRegistrationData): Promise<PortalRegistrationResponse> {
    const body = JSON.stringify(data);
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = generateSignature(this.config.secretKey, timestamp, body);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

        const response = await fetch(`${this.config.apiUrl}/api/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
            'X-Signature': signature,
            'X-Timestamp': timestamp.toString(),
          },
          body,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const result = await response.json() as PortalRegistrationResponse;

        if (!response.ok) {
          console.error(`Portal API error ${response.status}:`, JSON.stringify(result));
          // Don't retry on validation errors or auth errors
          if (response.status === 400 || response.status === 401 || response.status === 403) {
            return result;
          }

          throw new Error(result.error || `Portal error: ${response.status}`);
        }

        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        // Don't retry on abort (timeout)
        if ((error as Error).name === 'AbortError') {
          lastError = new Error('Portal request timed out');
        }

        // Wait before retrying (exponential backoff)
        if (attempt < this.config.maxRetries) {
          const delay = this.config.retryDelay * Math.pow(2, attempt);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Failed to connect to portal after retries',
    };
  }

  /**
   * Check if a user already exists by email
   * This should be called BEFORE payment to prevent duplicate registrations
   *
   * @param email - Email address to check
   * @returns CheckDuplicateResponse indicating if user exists
   */
  async checkDuplicate(email: string): Promise<CheckDuplicateResponse> {
    const timestamp = Math.floor(Date.now() / 1000);
    // For GET requests, body is empty string for signature
    const body = '';
    const signature = generateSignature(this.config.secretKey, timestamp, body);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(
        `${this.config.apiUrl}/api/check-duplicate?email=${encodeURIComponent(email.toLowerCase())}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'X-Signature': signature,
            'X-Timestamp': timestamp.toString(),
          },
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const result = await response.json() as CheckDuplicateResponse;
      return result;
    } catch (error) {
      console.error('Check duplicate error:', error);
      return {
        exists: false,
        error: error instanceof Error ? error.message : 'Failed to check duplicate',
      };
    }
  }

  /**
   * Check if portal is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${this.config.apiUrl}/api/info`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Singleton instance - configured via environment variables
let portalClientInstance: PortalClientService | null = null;

/**
 * Get the portal client instance
 *
 * Throws if portal is not configured (missing env vars)
 */
export function getPortalClient(): PortalClientService {
  if (!portalClientInstance) {
    const apiUrl = process.env.PORTAL_API_URL;
    const apiKey = process.env.PORTAL_API_KEY;
    const secretKey = process.env.PORTAL_SECRET_KEY;

    if (!apiUrl || !apiKey || !secretKey) {
      throw new Error('Portal client not configured. Set PORTAL_API_URL, PORTAL_API_KEY, and PORTAL_SECRET_KEY');
    }

    portalClientInstance = new PortalClientService({
      apiUrl,
      apiKey,
      secretKey,
      timeout: parseInt(process.env.PORTAL_TIMEOUT || '30000', 10),
      maxRetries: parseInt(process.env.PORTAL_MAX_RETRIES || '3', 10),
      retryDelay: parseInt(process.env.PORTAL_RETRY_DELAY || '1000', 10),
    });
  }

  return portalClientInstance;
}

/**
 * Check if portal integration is configured
 */
export function isPortalConfigured(): boolean {
  return !!(
    process.env.PORTAL_API_URL &&
    process.env.PORTAL_API_KEY &&
    process.env.PORTAL_SECRET_KEY
  );
}

/**
 * Reset the portal client instance (useful for testing)
 */
export function resetPortalClient(): void {
  portalClientInstance = null;
}

/**
 * Check if a user already exists in the portal by email
 * Convenience function that handles portal configuration check
 *
 * @param email - Email address to check
 * @returns CheckDuplicateResponse or null if portal not configured
 */
export async function checkPortalDuplicate(email: string): Promise<CheckDuplicateResponse | null> {
  if (!isPortalConfigured()) {
    return null;
  }

  try {
    const client = getPortalClient();
    return await client.checkDuplicate(email);
  } catch (error) {
    console.error('Error checking portal duplicate:', error);
    return null;
  }
}
