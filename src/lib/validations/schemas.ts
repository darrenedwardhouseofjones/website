/**
 * Zod validation schemas for API routes
 * Provides type-safe validation and sanitization
 */
import { z } from 'zod';
import { sanitizeString, normalizeEmail, normalizeCountryCode, generateSlug, COUNTRY_CODES, CURRENCY_CODES } from './sanitize';

// ============================================
// Base Schemas (Reusable)
// ============================================

export const emailSchema = z.string()
  .email('Invalid email address')
  .max(255, 'Email must be less than 255 characters')
  .transform(normalizeEmail);

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must be less than 100 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const countryCodeSchema = z.string()
  .length(2, 'Country code must be 2 characters')
  .refine(
    (code) => COUNTRY_CODES.includes(code.toUpperCase() as any),
    'Invalid country code'
  )
  .transform(normalizeCountryCode);

export const currencySchema = z.string()
  .length(3, 'Currency code must be 3 characters')
  .refine(
    (code) => CURRENCY_CODES.includes(code.toUpperCase() as any),
    'Invalid currency code'
  )
  .transform((c) => c.toUpperCase());

export const cuidSchema = z.string().cuid('Invalid ID format');

export const uuidSchema = z.string().uuid('Invalid ID format');

export const slugSchema = z.string()
  .min(1, 'Slug is required')
  .max(100, 'Slug must be less than 100 characters')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only');

export const phoneSchema = z.string()
  .max(20, 'Phone number must be less than 20 characters')
  .regex(/^[\d\s\-+()]*$/, 'Invalid phone number format')
  .optional();

export const urlSchema = z.string()
  .url('Invalid URL format')
  .max(500, 'URL must be less than 500 characters');

export const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((date) => {
    const parsed = new Date(date);
    return !isNaN(parsed.getTime());
  }, 'Invalid date');

export const datetimeSchema = z.string()
  .datetime({ message: 'Invalid datetime format' })
  .or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/));

// ============================================
// Ambassador Registration Schemas
// ============================================

export const memberSchema = z.object({
  firstName: z.string()
    .min(1, 'First name is required')
    .max(100, 'First name must be less than 100 characters')
    .transform(sanitizeString),
  lastName: z.string()
    .min(1, 'Last name is required')
    .max(100, 'Last name must be less than 100 characters')
    .transform(sanitizeString),
  email: emailSchema,
  dateOfBirth: dateSchema,
  country: countryCodeSchema,
  photoPath: z.string().max(500).optional(),
  phone: z.string()
    .max(20, 'Phone number must be less than 20 characters')
    .regex(/^[\d\s\-+()]*$/, 'Invalid phone number format')
    .optional(),
});

export const payItForwardSelectionSchema = z.object({
  packageId: cuidSchema,
  quantity: z.number()
    .int('Quantity must be a whole number')
    .min(1, 'Minimum quantity is 1')
    .max(10, 'Maximum quantity is 10'),
});

export const ambassadorRegisterSchema = z.object({
  packageId: cuidSchema,
  members: z.array(memberSchema)
    .min(1, 'At least one member is required')
    .max(10, 'Maximum 10 members per registration')
    .refine(
      (members) => {
        const emails = members.map(m => m.email);
        return new Set(emails).size === emails.length;
      },
      'Each member must have a unique email address'
    ),
  payItForwardSelections: z.array(payItForwardSelectionSchema).optional(),
  promoCode: z.string()
    .regex(/^[A-Z0-9\-]+$/i, 'Invalid promo code format')
    .max(30, 'Promo code must be less than 30 characters')
    .optional(),
  hardshipId: z.string()
    .regex(/^[a-f0-9\-]{36}$/i, 'Invalid hardship ID format')
    .optional(),
  acceptedTerms: z.literal(true, 'You must accept the Terms & Conditions'),
});

export type AmbassadorRegisterInput = z.infer<typeof ambassadorRegisterSchema>;

// ============================================
// Hardship Application Schema
// ============================================

export const hardshipApplicationSchema = z.object({
  firstName: z.string()
    .min(1, 'First name is required')
    .max(100)
    .transform(sanitizeString),
  lastName: z.string()
    .min(1, 'Last name is required')
    .max(100)
    .transform(sanitizeString),
  email: emailSchema,
  dateOfBirth: dateSchema,
  country: countryCodeSchema,
  requestedPackageId: cuidSchema,
  reason: z.string()
    .min(50, 'Please provide at least 50 characters explaining your hardship')
    .max(2000, 'Reason must be less than 2000 characters')
    .transform(sanitizeString),
  photoPath: z.string().min(1, 'Photo is required').max(500),
});

export type HardshipApplicationInput = z.infer<typeof hardshipApplicationSchema>;

// ============================================
// Donation Schemas
// ============================================

export const donationSchema = z.object({
  amount: z.number()
    .int('Amount must be a whole number')
    .min(100, 'Minimum donation is $1.00'),
  currency: currencySchema.default('USD'),
  donationType: z.enum(['ONE_TIME', 'MONTHLY', 'YEARLY']).default('ONE_TIME'),
  paymentMethod: z.enum(['STRIPE', 'PAYPAL', 'BANK_TRANSFER']).default('STRIPE'),
  email: emailSchema,
  name: z.string().min(1).max(200).transform(sanitizeString).optional(),
  isAnonymous: z.boolean().default(false),
  country: countryCodeSchema.optional(),
  message: z.string().max(1000).transform(sanitizeString).optional(),
  dedication: z.object({
    type: z.enum(['IN_HONOR', 'IN_MEMORY']),
    name: z.string().max(200).transform(sanitizeString),
    message: z.string().max(500).transform(sanitizeString).optional(),
  }).optional(),
  campaign: z.string().max(100).optional(),
  projectId: cuidSchema.optional(),
});

export type DonationInput = z.infer<typeof donationSchema>;

export const donationConfirmSchema = z.object({
  donationId: cuidSchema,
  paymentMethod: z.enum(['PAYPAL', 'BANK_TRANSFER']),
  paypalOrderId: z.string().max(100).optional(),
});

export type DonationConfirmInput = z.infer<typeof donationConfirmSchema>;

// ============================================
// Contact Form Schema
// ============================================

export const contactFormSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100)
    .transform(sanitizeString),
  email: emailSchema,
  phone: phoneSchema,
  subject: z.string()
    .min(1, 'Subject is required')
    .max(200)
    .transform(sanitizeString),
  message: z.string()
    .min(1, 'Message is required')
    .max(2000, 'Message must be less than 2000 characters')
    .transform(sanitizeString),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

// ============================================
// Blog Post Schemas
// ============================================

export const blogPostCreateSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200)
    .transform(sanitizeString),
  slug: slugSchema,
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string().max(300).optional(),
  categoryId: cuidSchema.optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  publishedAt: datetimeSchema.optional(),
  featured: z.boolean().default(false),
  author: z.string().max(100).optional(),
  tags: z.array(z.string().max(50)).optional(),
  coverImage: urlSchema.optional(),
});

export const blogPostUpdateSchema = blogPostCreateSchema.partial();

export type BlogPostCreateInput = z.infer<typeof blogPostCreateSchema>;
export type BlogPostUpdateInput = z.infer<typeof blogPostUpdateSchema>;

// ============================================
// Project Schemas
// ============================================

export const projectCreateSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeString),
  summary: z.string().min(1).max(500).transform(sanitizeString),
  description: z.string().min(1),
  country: countryCodeSchema,
  slug: slugSchema.optional(),
  category: z.enum(['FOOD_AID', 'MEDICAL', 'EDUCATION', 'SHELTER', 'CLEAN_WATER']).default('FOOD_AID'),
  status: z.enum(['PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED']).default('PLANNING'),
  goalAmount: z.number().min(0).optional(),
  tags: z.array(z.string().max(50)).optional(),
  coverImage: z.string().max(500).optional(),
  organization: z.string().max(200).optional(),
  websiteUrl: z.string().max(500).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  featured: z.boolean().default(false),
});

// Project query schema for filtering
export const projectQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED']).optional(),
  category: z.enum(['FOOD_AID', 'MEDICAL', 'EDUCATION', 'SHELTER', 'CLEAN_WATER']).optional(),
  search: z.string().max(200).optional(),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;

// ============================================
// Resource Schemas
// ============================================

export const resourceCreateSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeString),
  slug: slugSchema,
  description: z.string().max(1000).optional(),
  content: z.string().optional(),
  type: z.enum(['DOCUMENT', 'VIDEO', 'AUDIO', 'IMAGE', 'ARTICLE', 'EXTERNAL']),
  categoryId: cuidSchema.optional(),
  accessLevel: z.enum(['PUBLIC', 'REGISTERED', 'MEMBER', 'ADMIN']).default('PUBLIC'),
  featured: z.boolean().default(false),
  requiresAuth: z.boolean().default(false),
  author: z.string().max(100).optional(),
  source: z.string().max(200).optional(),
  externalUrl: urlSchema.optional(),
  tags: z.array(z.string().max(50)).optional(),
});

export const resourceUpdateSchema = resourceCreateSchema.partial();

export type ResourceCreateInput = z.infer<typeof resourceCreateSchema>;
export type ResourceUpdateInput = z.infer<typeof resourceUpdateSchema>;

// ============================================
// Payment Settings Schema
// ============================================

export const paymentSettingsSchema = z.object({
  stripeEnabled: z.boolean().optional(),
  stripeTestMode: z.boolean().optional(),
  stripePublishableKey: z.string().max(100).optional(),
  stripeSecretKey: z.string().max(100).optional(),
  stripeWebhookSecret: z.string().max(100).optional(),
  paypalEnabled: z.boolean().optional(),
  paypalTestMode: z.boolean().optional(),
  paypalClientId: z.string().max(100).optional(),
  paypalClientSecret: z.string().max(100).optional(),
  bankTransferEnabled: z.boolean().optional(),
  bankCountry: countryCodeSchema.optional(),
  bankName: z.string().max(100).optional(),
  bankAccountName: z.string().max(100).optional(),
  bankAccountNumber: z.string().max(50).optional(),
  bankRoutingNumber: z.string().max(50).optional(),
  bankInstructions: z.string().max(2000).optional(),
  defaultCurrency: currencySchema.default('USD'),
  minDonationAmount: z.number().int().min(100).default(100),
  suggestedAmounts: z.array(z.number().int().min(100)).optional(),
  sendReceiptEmails: z.boolean().optional(),
  receiptFromName: z.string().max(100).optional(),
  receiptFromEmail: emailSchema.optional(),
});

export type PaymentSettingsInput = z.infer<typeof paymentSettingsSchema>;

// ============================================
// Ambassador Package Schema
// ============================================

export const ambassadorPackageSchema = z.object({
  name: z.string().min(1).max(100).transform(sanitizeString),
  slug: slugSchema,
  description: z.string().max(500).optional(),
  price: z.number().min(0, 'Price must be 0 or greater'),
  currency: currencySchema.default('USD'),
  adults: z.number().int().min(1).max(10).default(1),
  children: z.number().int().min(0).max(10).default(0),
  maxChildren: z.number().int().min(0).max(10).optional(),
  minAge: z.number().int().min(0).max(100).optional(),
  maxAge: z.number().int().min(0).max(100).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type AmbassadorPackageInput = z.infer<typeof ambassadorPackageSchema>;

// ============================================
// Auth Schemas
// ============================================

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  firstName: z.string().min(1).max(100).transform(sanitizeString),
  lastName: z.string().min(1).max(100).transform(sanitizeString),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const resetPasswordRequestSchema = z.object({
  email: emailSchema,
});

export const resetPasswordConfirmSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ResetPasswordRequestInput = z.infer<typeof resetPasswordRequestSchema>;
export type ResetPasswordConfirmInput = z.infer<typeof resetPasswordConfirmSchema>;

// ============================================
// Check Duplicate Schema
// ============================================

export const checkDuplicateSchema = z.object({
  email: emailSchema,
});

export type CheckDuplicateInput = z.infer<typeof checkDuplicateSchema>;

// ============================================
// Site Settings Schema
// ============================================

export const siteSettingsSchema = z.object({
  siteName: z.string().min(1).max(100).transform(sanitizeString).optional(),
  siteTagline: z.string().max(200).transform(sanitizeString).optional(),
  siteLogo: z.string().max(500).optional(),
  siteFavicon: z.string().max(500).optional(),
  siteDescription: z.string().max(1000).transform(sanitizeString).optional(),
  footerText: z.string().max(500).transform(sanitizeString).optional(),
  contactEmail: emailSchema.optional(),
  contactPhone: z.string().max(30).optional(),
  contactPhoneSecondary: z.string().max(30).optional(),
  contactAddress: z.string().max(500).transform(sanitizeString).optional(),
  contactCity: z.string().max(100).transform(sanitizeString).optional(),
  contactState: z.string().max(100).transform(sanitizeString).optional(),
  contactPostalCode: z.string().max(20).optional(),
  contactCountry: z.string().max(100).transform(sanitizeString).optional(),
  mapLatitude: z.coerce.number().min(-90).max(90).optional(),
  mapLongitude: z.coerce.number().min(-180).max(180).optional(),
  mapZoom: z.coerce.number().int().min(1).max(20).optional(),
  hoursMonday: z.string().max(50).optional(),
  hoursTuesday: z.string().max(50).optional(),
  hoursWednesday: z.string().max(50).optional(),
  hoursThursday: z.string().max(50).optional(),
  hoursFriday: z.string().max(50).optional(),
  hoursSaturday: z.string().max(50).optional(),
  hoursSunday: z.string().max(50).optional(),
  socialFacebook: urlSchema.optional().or(z.literal("")),
  socialTwitter: urlSchema.optional().or(z.literal("")),
  socialLinkedIn: urlSchema.optional().or(z.literal("")),
  socialInstagram: urlSchema.optional().or(z.literal("")),
  socialYouTube: urlSchema.optional().or(z.literal("")),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#14B8A7"),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#F97316"),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

// ============================================
// Admin Email Send Schema
// ============================================

export const adminEmailSendSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('welcome'),
    registrationId: cuidSchema,
  }),
  z.object({
    type: z.literal('payment-confirmation'),
    registrationId: cuidSchema,
  }),
  z.object({
    type: z.literal('hardship-status'),
    hardshipId: uuidSchema,
    email: emailSchema,
    status: z.enum(['approved', 'declined']),
    notes: z.string().max(1000).transform(sanitizeString).optional(),
  }),
]);

export type AdminEmailSendInput = z.infer<typeof adminEmailSendSchema>;

// ============================================
// Admin Users Query Schema
// ============================================

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED', 'DELETED']).optional(),
  search: z.string().max(200).optional(),
});

export type AdminUsersQueryInput = z.infer<typeof adminUsersQuerySchema>;

// ============================================
// Hardship Application Review Schema
// ============================================

export const hardshipReviewSchema = z.object({
  reviewNotes: z.string().max(2000).transform(sanitizeString).optional(),
});

export type HardshipReviewInput = z.infer<typeof hardshipReviewSchema>;

// ============================================
// Resource Category Schema
// ============================================

export const resourceCategoryCreateSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100)
    .transform(sanitizeString),
  slug: z.string()
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  description: z.string().max(500).transform(sanitizeString).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  showInNav: z.boolean().default(true),
});

export type ResourceCategoryCreateInput = z.infer<typeof resourceCategoryCreateSchema>;

// ============================================
// Public API Query Schemas
// ============================================

// Donations public query
export const donationsQuerySchema = z.object({
  campaign: z.string().max(100).optional(),
});

// Projects public query
export const projectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  category: z.string().max(50).optional(),
  country: z.string().max(100).optional(),
  featured: z.enum(['true', 'false']).optional(),
});

// Resources public query
export const resourcesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['DOCUMENT', 'VIDEO', 'AUDIO', 'IMAGE', 'ARTICLE', 'EXTERNAL']).optional(),
  category: z.string().max(100).optional(),
  search: z.string().max(200).optional(),
  featured: z.enum(['true', 'false']).optional(),
});

// Blog posts public query
export const blogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(9),
  category: z.string().max(100).optional(),
});

// Resource download query
export const downloadQuerySchema = z.object({
  token: z.string().min(1, 'Download token is required').max(200),
});

// ============================================
// Admin API Query Schemas
// ============================================

// Admin donations query
export const adminDonationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED', 'CANCELLED']).optional(),
  paymentMethod: z.enum(['STRIPE', 'PAYPAL', 'BANK_TRANSFER']).optional(),
  search: z.string().max(200).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

// Admin registrations query
export const registrationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['all', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED']).optional(),
  search: z.string().max(200).optional(),
});

// Admin hardship query
export const adminHardshipQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['all', 'PENDING', 'NOMINATED', 'UNDER_REVIEW', 'APPROVED', 'DECLINED', 'COMPLETED']).optional(),
  search: z.string().max(200).optional(),
});

export type DonationsQueryInput = z.infer<typeof donationsQuerySchema>;
export type ProjectsQueryInput = z.infer<typeof projectsQuerySchema>;
export type ResourcesQueryInput = z.infer<typeof resourcesQuerySchema>;
export type BlogQueryInput = z.infer<typeof blogQuerySchema>;
export type DownloadQueryInput = z.infer<typeof downloadQuerySchema>;
export type AdminDonationsQueryInput = z.infer<typeof adminDonationsQuerySchema>;
export type RegistrationsQueryInput = z.infer<typeof registrationsQuerySchema>;
export type AdminHardshipQueryInput = z.infer<typeof adminHardshipQuerySchema>;

// Analytics query schema (for engagement and traffic)
export const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
});

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;

// ============================================
// Hardship Nomination Schema (Admin)
// ============================================

export const hardshipNominateSchema = z.object({
  firstName: z.string()
    .min(1, 'First name is required')
    .max(100)
    .transform(sanitizeString),
  lastName: z.string()
    .min(1, 'Last name is required')
    .max(100)
    .transform(sanitizeString),
  email: emailSchema,
  dateOfBirth: dateSchema,
  country: countryCodeSchema,
  requestedPackageId: cuidSchema,
  reason: z.string()
    .min(10, 'Please provide a reason for the nomination')
    .max(2000, 'Reason must be less than 2000 characters')
    .transform(sanitizeString)
    .optional(),
});

export type HardshipNominateInput = z.infer<typeof hardshipNominateSchema>;

// ============================================
// Hardship Verify Schema (Admin)
// ============================================

export const hardshipVerifySchema = z.object({
  reviewNotes: z.string()
    .max(2000, 'Notes must be less than 2000 characters')
    .transform(sanitizeString)
    .optional(),
});

export type HardshipVerifyInput = z.infer<typeof hardshipVerifySchema>;

// ============================================
// Hardship Decline Schema (Admin)
// ============================================

export const hardshipDeclineSchema = z.object({
  declinedReason: z.string()
    .min(1, 'Reason for declining is required')
    .max(2000, 'Reason must be less than 2000 characters')
    .transform(sanitizeString),
});

export type HardshipDeclineInput = z.infer<typeof hardshipDeclineSchema>;

// ============================================
// Promo Code Validation Schema (Public)
// ============================================

export const promoCodeValidateSchema = z.object({
  code: z.string()
    .regex(/^[A-Z0-9\-]+$/i, 'Invalid promo code format')
    .max(30, 'Promo code must be less than 30 characters'),
  packageId: cuidSchema,
  memberEmail: emailSchema,
  memberFirstName: z.string().max(100).optional(),
  memberLastName: z.string().max(100).optional(),
});

export type PromoCodeValidateInput = z.infer<typeof promoCodeValidateSchema>;

// ============================================
// Promo Code Create Schema (Admin)
// ============================================

export const promoCodeCreateSchema = z.object({
  code: z.string()
    .regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, 'Code must be uppercase letters, numbers, and hyphens')
    .min(4, 'Code must be at least 4 characters')
    .max(30, 'Code must be less than 30 characters'),
  name: z.string().max(100).transform(sanitizeString).optional(),
  description: z.string().max(500).transform(sanitizeString).optional(),
  discountType: z.enum(['FULL', 'PERCENTAGE', 'FIXED']),
  discountValue: z.number().int().min(0),
  maxUses: z.number().int().min(1).optional(),
  singleUse: z.boolean().default(true),
  expiresAt: z.string().datetime().optional(),
  packageId: cuidSchema.optional(),
});

export type PromoCodeCreateInput = z.infer<typeof promoCodeCreateSchema>;
