/**
 * Email Encryption Service
 *
 * Provides AES-256-GCM encryption for email addresses.
 * Used to protect user privacy in case of database breach.
 *
 * Security:
 * - Algorithm: AES-256-GCM (authenticated encryption)
 * - Key: 32 bytes from environment variable
 * - IV: 12 bytes random per encryption
 * - Auth Tag: 16 bytes (included in output)
 */

import crypto from 'crypto';

export interface EncryptedEmail {
  encrypted: string;  // Base64 encoded ciphertext
  iv: string;         // Base64 encoded IV
  authTag: string;    // Base64 encoded auth tag
}

/**
 * Email Encryption Service
 *
 * Uses AES-256-GCM for authenticated encryption.
 * Each email is encrypted with a unique random IV.
 */
export class EmailEncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly ivLength = 12; // 12 bytes is optimal for GCM
  private readonly authTagLength = 16; // 16 bytes auth tag
  private key: Buffer | null = null;

  constructor() {
    this.initializeKey();
  }

  /**
   * Initialize encryption key from environment
   */
  private initializeKey(): void {
    const keyHex = process.env.EMAIL_ENCRYPTION_KEY;

    if (!keyHex) {
      console.warn('EMAIL_ENCRYPTION_KEY not set - email encryption disabled');
      return;
    }

    // Key should be 32 bytes (256 bits) in hex format (64 characters)
    if (keyHex.length !== 64) {
      console.error('EMAIL_ENCRYPTION_KEY must be 64 hex characters (32 bytes)');
      return;
    }

    try {
      this.key = Buffer.from(keyHex, 'hex');

      if (this.key.length !== 32) {
        console.error('EMAIL_ENCRYPTION_KEY must decode to 32 bytes');
        this.key = null;
      }
    } catch (error) {
      console.error('Invalid EMAIL_ENCRYPTION_KEY format:', error);
      this.key = null;
    }
  }

  /**
   * Check if encryption is available
   */
  isEncryptionAvailable(): boolean {
    return this.key !== null;
  }

  /**
   * Encrypt an email address
   *
   * @param email - Plain text email
   * @returns Encrypted email data or null if encryption unavailable
   */
  encrypt(email: string): EncryptedEmail | null {
    if (!this.key) {
      return null;
    }

    try {
      // Generate random IV
      const iv = crypto.randomBytes(this.ivLength);

      // Create cipher
      const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

      // Encrypt
      let encrypted = cipher.update(email, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      // Get auth tag
      const authTag = cipher.getAuthTag();

      return {
        encrypted,
        iv: iv.toString('base64'),
        authTag: authTag.toString('base64'),
      };
    } catch (error) {
      console.error('Email encryption error:', error);
      return null;
    }
  }

  /**
   * Decrypt an email address
   *
   * @param data - Encrypted email data
   * @returns Decrypted email or null if decryption fails
   */
  decrypt(data: EncryptedEmail): string | null {
    if (!this.key) {
      return null;
    }

    try {
      // Decode IV and auth tag
      const iv = Buffer.from(data.iv, 'base64');
      const authTag = Buffer.from(data.authTag, 'base64');

      // Create decipher
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      decipher.setAuthTag(authTag);

      // Decrypt
      let decrypted = decipher.update(data.encrypted, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Email decryption error:', error);
      return null;
    }
  }

  /**
   * Encrypt email and return formatted string for storage
   *
   * @param email - Plain text email
   * @returns Base64 encoded encrypted data or original email if encryption unavailable
   */
  encryptToString(email: string): string {
    const encrypted = this.encrypt(email);
    if (!encrypted) {
      return email; // Return original if encryption unavailable
    }

    // Combine into single string: iv:authTag:encrypted
    return `${encrypted.iv}:${encrypted.authTag}:${encrypted.encrypted}`;
  }

  /**
   * Decrypt email from formatted string
   *
   * @param encryptedString - Encrypted email string
   * @returns Decrypted email or original string if not encrypted
   */
  decryptFromString(encryptedString: string): string {
    // Check if it's an encrypted format (contains colons)
    if (!encryptedString.includes(':')) {
      return encryptedString; // Not encrypted, return as-is
    }

    const parts = encryptedString.split(':');
    if (parts.length !== 3) {
      return encryptedString; // Not our format, return as-is
    }

    const [iv, authTag, encrypted] = parts;
    const decrypted = this.decrypt({ encrypted, iv, authTag });

    return decrypted || encryptedString;
  }

  /**
   * Generate a new encryption key (for setup)
   *
   * @returns 32-byte key in hex format
   */
  static generateKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}

// Singleton instance
let emailEncryptionServiceInstance: EmailEncryptionService | null = null;

/**
 * Get the email encryption service instance
 */
export function getEmailEncryptionService(): EmailEncryptionService {
  if (!emailEncryptionServiceInstance) {
    emailEncryptionServiceInstance = new EmailEncryptionService();
  }
  return emailEncryptionServiceInstance;
}

/**
 * Encrypt an email address
 *
 * @param email - Plain text email
 * @returns Object with encrypted data or original email if encryption unavailable
 */
export function encryptEmail(email: string): { email: string; iv?: string; authTag?: string } {
  const service = getEmailEncryptionService();

  if (!service.isEncryptionAvailable()) {
    return { email };
  }

  const encrypted = service.encrypt(email);
  if (!encrypted) {
    return { email };
  }

  return {
    email: encrypted.encrypted,
    iv: encrypted.iv,
    authTag: encrypted.authTag,
  };
}

/**
 * Decrypt an email address
 *
 * @param encryptedEmail - Encrypted email data
 * @param iv - Encryption IV
 * @param authTag - Authentication tag
 * @returns Decrypted email or encrypted value if decryption fails
 */
export function decryptEmail(encryptedEmail: string, iv?: string, authTag?: string): string {
  if (!iv || !authTag) {
    return encryptedEmail; // Not encrypted
  }

  const service = getEmailEncryptionService();
  const decrypted = service.decrypt({ encrypted: encryptedEmail, iv, authTag });

  return decrypted || encryptedEmail;
}
