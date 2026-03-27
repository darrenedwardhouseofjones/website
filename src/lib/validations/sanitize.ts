/**
 * Sanitization and security helper functions
 * Used with Zod transforms for input validation
 */

/**
 * Remove HTML tags, JavaScript, and event handlers from string input
 * Prevents XSS attacks
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers (onclick, onerror, etc.)
    .replace(/data:/gi, '') // Remove data: URLs
    .trim();
}

/**
 * Sanitize string but allow basic formatting (paragraphs, line breaks)
 * Useful for textareas that need basic formatting
 */
export function sanitizeRichText(input: string): string {
  return input
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim();
}

/**
 * Normalize email address
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/**
 * Normalize country code to ISO 3166-1 alpha-2
 */
export function normalizeCountryCode(code: string): string {
  return code.toUpperCase().slice(0, 2);
}

/**
 * Generate a URL-safe slug from a string
 */
export function generateSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars (except spaces and hyphens)
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Validate slug format
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Allowed file MIME types by category
 */
export const ALLOWED_MIME_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
} as const;

/**
 * Maximum file sizes by category (in bytes)
 */
export const MAX_FILE_SIZES = {
  image: 10 * 1024 * 1024, // 10MB
  document: 25 * 1024 * 1024, // 25MB
  video: 100 * 1024 * 1024, // 100MB
  audio: 50 * 1024 * 1024, // 50MB
  default: 10 * 1024 * 1024, // 10MB
} as const;

/**
 * ISO 3166-1 alpha-2 country codes (common ones)
 */
export const COUNTRY_CODES = [
  'AF', 'AL', 'DZ', 'AD', 'AO', 'AG', 'AR', 'AM', 'AU', 'AT', 'AZ', 'BS', 'BH', 'BD', 'BB', 'BY', 'BE', 'BZ', 'BJ', 'BT', 'BO', 'BA', 'BW', 'BR', 'BN', 'BG', 'BF', 'BI', 'KH', 'CM', 'CA', 'CV', 'CF', 'TD', 'CL', 'CN', 'CO', 'KM', 'CG', 'CD', 'CR', 'HR', 'CU', 'CY', 'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG', 'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FJ', 'FI', 'FR', 'GA', 'GM', 'GE', 'DE', 'GH', 'GR', 'GD', 'GT', 'GN', 'GW', 'GY', 'HT', 'HN', 'HU', 'IS', 'IN', 'ID', 'IR', 'IQ', 'IE', 'IL', 'IT', 'JM', 'JP', 'JO', 'KZ', 'KE', 'KI', 'KP', 'KR', 'XK', 'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MG', 'MW', 'MY', 'MV', 'ML', 'MT', 'MH', 'MR', 'MU', 'MX', 'FM', 'MD', 'MC', 'MN', 'ME', 'MA', 'MZ', 'MM', 'NA', 'NR', 'NP', 'NL', 'NZ', 'NI', 'NE', 'NG', 'MK', 'NO', 'OM', 'PK', 'PW', 'PS', 'PA', 'PG', 'PY', 'PE', 'PH', 'PL', 'PT', 'QA', 'RO', 'RU', 'RW', 'KN', 'LC', 'VC', 'WS', 'SM', 'ST', 'SA', 'SN', 'RS', 'SC', 'SL', 'SG', 'SK', 'SI', 'SB', 'SO', 'ZA', 'SS', 'ES', 'LK', 'SD', 'SR', 'SE', 'CH', 'SY', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TO', 'TT', 'TN', 'TR', 'TM', 'TV', 'UG', 'UA', 'AE', 'GB', 'US', 'UY', 'UZ', 'VU', 'VA', 'VE', 'VN', 'YE', 'ZM', 'ZW'
] as const;

/**
 * Common currency codes (ISO 4217)
 */
export const CURRENCY_CODES = [
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'MXN', 'BRL', 'KRW', 'SGD', 'HKD', 'NOK', 'SEK', 'DKK', 'NZD', 'ZAR', 'RUB', 'TRY', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'CZK', 'ILS', 'CLP', 'PKR', 'EGP', 'TWD', 'AED', 'COP', 'SAR', 'VND', 'NGN', 'BDT', 'QAR', 'KWD', 'CRC', 'PEN', 'RON', 'DOP', 'JOD', 'TZS', 'UGX', 'KES', 'GHS', 'MAD', 'ETB', 'LKR', 'AOA', 'MMK', 'IQD', 'HTG', 'NPR', 'BHD', 'KYD', 'XCD', 'BND', 'BWP', 'BGN', 'BAM', 'BYN', 'HNL', 'PYG', 'UYU', 'BOB', 'GTQ', 'NIO', 'MKD', 'MUR', 'ALL', 'MZN', 'SCR', 'SDG', 'TND', 'TTD', 'NAD', 'BWP', 'LYD', 'RSD', 'BAM', 'KZT', 'MNT', 'AMD', 'GEL', 'AZN', 'UZS', 'KGS', 'TJS', 'TMT'
] as const;

/**
 * Validate a file's MIME type against allowed types
 */
export function isValidMimeType(mimeType: string, category: keyof typeof ALLOWED_MIME_TYPES): boolean {
  const allowed = ALLOWED_MIME_TYPES[category];
  return (allowed as readonly string[]).includes(mimeType);
}

/**
 * Validate file size
 */
export function isValidFileSize(size: number, category: keyof typeof MAX_FILE_SIZES = 'default'): boolean {
  return size > 0 && size <= MAX_FILE_SIZES[category];
}
