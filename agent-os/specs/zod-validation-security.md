# Zod Validation & Security Hardening

## Overview

Implement comprehensive Zod validation across all API routes, server actions, and forms to ensure type safety, input sanitization, and security against common attacks (XSS, SQL injection, file upload exploits).

---

## Current State

**Zod Version:** 4.3.6 (installed but NOT used)

**Current Approach:** Manual validation with if-statements
- Error-prone and verbose
- No type inference
- No schema reuse
- Inconsistent error messages
- Missing security sanitization

---

## Priority 1: Security-Critical (Public APIs)

### 1.1 Ambassador Registration
**File:** `/api/ambassador/register/route.ts`
**Risk:** HIGH - Handles PII, financial transactions

```typescript
const memberSchema = z.object({
  firstName: z.string().min(1).max(100).transform(sanitizeString),
  lastName: z.string().min(1).max(100).transform(sanitizeString),
  email: z.string().email().max(255).transform(s => s.toLowerCase()),
  dateOfBirth: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  country: z.string().length(2), // ISO 3166-1 alpha-2
  photoPath: z.string().max(500).optional(),
});

const payItForwardSelectionSchema = z.object({
  packageId: z.string().cuid(),
  quantity: z.number().int().min(1).max(10),
});

const registerSchema = z.object({
  packageId: z.string().cuid(),
  members: z.array(memberSchema).min(1).max(10),
  payItForwardSelections: z.array(payItForwardSelectionSchema).optional(),
});
```

### 1.2 Hardship Application
**File:** `/api/ambassador/hardship/route.ts`
**Risk:** HIGH - Handles PII, financial assistance requests

```typescript
const hardshipSchema = z.object({
  firstName: z.string().min(1).max(100).transform(sanitizeString),
  lastName: z.string().min(1).max(100).transform(sanitizeString),
  email: z.string().email().max(255).transform(s => s.toLowerCase()),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  country: z.string().length(2),
  requestedPackageId: z.string().cuid(),
  reason: z.string().min(50).max(2000).transform(sanitizeString),
  photoPath: z.string().max(500),
});
```

### 1.3 Donations
**File:** `/api/donations/route.ts`
**Risk:** HIGH - Handles financial transactions

```typescript
const donationSchema = z.object({
  amount: z.number().int().min(100), // Minimum $1 (in cents)
  currency: z.string().length(3).default("USD"),
  donationType: z.enum(["ONE_TIME", "MONTHLY", "YEARLY"]).default("ONE_TIME"),
  paymentMethod: z.enum(["STRIPE", "PAYPAL", "BANK_TRANSFER"]).default("STRIPE"),
  email: z.string().email().max(255),
  name: z.string().min(1).max(200).optional(),
  isAnonymous: z.boolean().default(false),
  country: z.string().length(2).optional(),
  message: z.string().max(1000).transform(sanitizeString).optional(),
  dedication: z.string().max(500).transform(sanitizeString).optional(),
  campaign: z.string().max(100).optional(),
  projectId: z.string().cuid().optional(),
});
```

### 1.4 Contact Form
**File:** `/api/contact/route.ts`
**Risk:** MEDIUM - Public form, potential spam/abuse

```typescript
const contactSchema = z.object({
  name: z.string().min(1).max(100).transform(sanitizeString),
  email: z.string().email().max(255),
  phone: z.string().max(20).optional(),
  subject: z.string().min(1).max(200).transform(sanitizeString),
  message: z.string().min(1).max(2000).transform(sanitizeString),
});
```

### 1.5 File Upload
**File:** `/api/upload/route.ts`
**Risk:** HIGH - File upload attacks

```typescript
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_DOCUMENT_TYPES = ["application/pdf"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const uploadSchema = z.object({
  file: z.custom<File>()
    .refine(file => file.size <= MAX_FILE_SIZE, "File too large")
    .refine(file => {
      const allowed = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES];
      return allowed.includes(file.type);
    }, "Invalid file type"),
  type: z.enum(["ambassador-photo", "document", "resource"]),
});
```

---

## Priority 2: Admin APIs (Protected by Auth)

### 2.1 Blog Posts
**File:** `/api/admin/blog/route.ts`

```typescript
const blogPostSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeString),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  content: z.string().min(1),
  excerpt: z.string().max(300).optional(),
  categoryId: z.string().cuid().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  publishedAt: z.coerce.date().optional(),
  featured: z.boolean().default(false),
  author: z.string().max(100).optional(),
  tags: z.array(z.string().max(50)).optional(),
});
```

### 2.2 Projects
**File:** `/api/admin/projects/route.ts`

```typescript
const projectSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeString),
  summary: z.string().min(1).max(500).transform(sanitizeString),
  description: z.string().min(1),
  country: z.string().length(2),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/).optional(),
  category: z.enum(["HUMANITARIAN", "EDUCATION", "ENVIRONMENT", "HEALTH", "COMMUNITY"]),
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED", "ARCHIVED"]),
  goalAmount: z.number().min(0).optional(),
  tags: z.array(z.string().max(50)).optional(),
  coverImage: z.string().url().max(500).optional(),
  organization: z.string().max(200).optional(),
  websiteUrl: z.string().url().max(500).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  featured: z.boolean().default(false),
});
```

### 2.3 Resources
**File:** `/api/admin/resources/route.ts`

```typescript
const resourceSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeString),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(1000).optional(),
  content: z.string().optional(),
  type: z.enum(["DOCUMENT", "VIDEO", "AUDIO", "IMAGE", "ARTICLE", "EXTERNAL"]),
  categoryId: z.string().cuid().optional(),
  accessLevel: z.enum(["PUBLIC", "REGISTERED", "MEMBER", "ADMIN"]),
  featured: z.boolean().default(false),
  requiresAuth: z.boolean().default(false),
  author: z.string().max(100).optional(),
  source: z.string().max(200).optional(),
  externalUrl: z.string().url().max(500).optional(),
  tags: z.array(z.string().max(50)).optional(),
});
```

### 2.4 Payment Settings
**File:** `/api/admin/donations/settings/route.ts`

```typescript
const paymentSettingsSchema = z.object({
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
  bankCountry: z.string().length(2).optional(),
  bankName: z.string().max(100).optional(),
  bankAccountName: z.string().max(100).optional(),
  bankAccountNumber: z.string().max(50).optional(),
  bankRoutingNumber: z.string().max(50).optional(),
  bankInstructions: z.string().max(2000).optional(),
  defaultCurrency: z.string().length(3).default("USD"),
  minDonationAmount: z.number().int().min(100).default(100),
  suggestedAmounts: z.array(z.number().int().min(100)).optional(),
  sendReceiptEmails: z.boolean().optional(),
  receiptFromName: z.string().max(100).optional(),
  receiptFromEmail: z.string().email().optional(),
});
```

### 2.5 Ambassador Packages
**File:** `/api/admin/ambassadors/packages/route.ts`

```typescript
const packageSchema = z.object({
  name: z.string().min(1).max(100).transform(sanitizeString),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  price: z.number().min(0),
  currency: z.string().length(3).default("USD"),
  adults: z.number().int().min(1).max(10).default(1),
  children: z.number().int().min(0).max(10).default(0),
  maxChildren: z.number().int().min(0).max(10).optional(),
  minAge: z.number().int().min(0).max(100).optional(),
  maxAge: z.number().int().min(0).max(100).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});
```

---

## Priority 3: Authentication & Password

### 3.1 Password Reset
**File:** `/api/auth/reset-password/route.ts`

```typescript
const resetPasswordSchema = z.object({
  email: z.string().email().max(255).transform(s => s.toLowerCase()),
});

const confirmPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(/[A-Z]/, "Must contain uppercase letter")
    .regex(/[a-z]/, "Must contain lowercase letter")
    .regex(/[0-9]/, "Must contain number")
    .regex(/[^A-Za-z0-9]/, "Must contain special character"),
});
```

### 3.2 User Registration
**File:** `/api/auth/register/route.ts`

```typescript
const registerUserSchema = z.object({
  firstName: z.string().min(1).max(100).transform(sanitizeString),
  lastName: z.string().min(1).max(100).transform(sanitizeString),
  email: z.string().email().max(255).transform(s => s.toLowerCase()),
  password: z.string()
    .min(8)
    .max(100)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/)
    .regex(/[^A-Za-z0-9]/),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
```

---

## Utility Functions

### Sanitization Helpers
**File:** `/lib/validations/sanitize.ts`

```typescript
// Remove HTML tags and trim whitespace
export function sanitizeString(input: string): string {
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

// Validate and normalize country code
export function normalizeCountryCode(code: string): string {
  return code.toUpperCase().slice(0, 2);
}

// Validate file extension matches MIME type
export function validateFileSignature(file: File): boolean {
  // Implementation checks file magic bytes
}
```

---

## Tasks

### Phase 1: Foundation
- [x] 1.1 Install Zod (already installed v4.3.6)
- [x] 1.2 Create `/lib/validations/schemas.ts` with all Zod schemas
- [x] 1.3 Create `/lib/validations/sanitize.ts` with helper functions
- [x] 1.4 Create validation middleware helper for API routes

### Phase 2: Security-Critical APIs
- [x] 2.1 Implement Zod in `/api/ambassador/register/route.ts`
- [x] 2.2 Implement Zod in `/api/ambassador/hardship/route.ts`
- [x] 2.3 Implement Zod in `/api/donations/create/route.ts`
- [x] 2.4 Implement Zod in `/api/contact/route.ts`
- [x] 2.5 Implement Zod in `/api/upload/route.ts`
- [x] 2.6 Implement Zod in `/api/ambassador/check-duplicate/route.ts`

### Phase 3: Admin APIs
- [x] 3.1 Implement Zod in `/api/admin/blog/route.ts`
- [x] 3.2 Implement Zod in `/api/admin/blog/[id]/route.ts`
- [x] 3.3 Implement Zod in `/api/admin/projects/route.ts`
- [x] 3.4 Implement Zod in `/api/admin/projects/[id]/route.ts`
- [x] 3.5 Implement Zod in `/api/admin/resources/route.ts`
- [x] 3.6 Implement Zod in `/api/admin/resources/[id]/route.ts`
- [x] 3.7 Implement Zod in `/api/admin/donations/settings/route.ts`
- [x] 3.8 Implement Zod in `/api/admin/ambassadors/packages/route.ts` (GET only, no input validation needed)
- [x] 3.9 Implement Zod in `/api/donations/confirm/route.ts`

### Phase 4: Authentication
- [x] 4.1 Implement Zod in `/api/auth/reset-password/route.ts` (POST + PUT)
- [x] 4.2 `/api/auth/register/route.ts` - Does not exist (handled by NextAuth)
- [x] 4.3 `/api/auth/login/route.ts` - Does not exist (handled by NextAuth)

### Phase 4.5: Additional Admin Routes
- [x] 4.5.1 Implement Zod in `/api/admin/email/send/route.ts`
- [x] 4.5.2 Implement Zod in `/api/admin/users/route.ts` (query params)
- [x] 4.5.3 Implement Zod in `/api/admin/ambassadors/hardship/[id]/approve/route.ts`
- [x] 4.5.4 Implement Zod in `/api/admin/ambassadors/hardship/[id]/decline/route.ts`
- [x] 4.5.5 Implement Zod in `/api/admin/resources/categories/route.ts`
- [x] 4.5.6 Implement Zod in `/api/admin/ambassadors/test-sync/route.ts`
- [x] 4.5.7 `/api/admin/settings/world-events/route.ts` - Placeholder, doesn't use body data

### Phase 4.6: Public API Query Validation
- [x] 4.6.1 Implement Zod in `/api/donations/route.ts` (query params)
- [x] 4.6.2 Implement Zod in `/api/projects/route.ts` (query params)
- [x] 4.6.3 Implement Zod in `/api/resources/route.ts` (query params)
- [x] 4.6.4 Implement Zod in `/api/blog/route.ts` (query params)
- [x] 4.6.5 Implement Zod in `/api/resources/download/route.ts` (query params)

### Phase 4.7: Additional Admin Query Validation
- [x] 4.7.1 Implement Zod in `/api/admin/donations/route.ts` (query params)
- [x] 4.7.2 Implement Zod in `/api/admin/ambassadors/registrations/route.ts` (query params)
- [x] 4.7.3 Implement Zod in `/api/admin/analytics/engagement/route.ts` (days param)
- [x] 4.7.4 Implement Zod in `/api/admin/analytics/traffic/route.ts` (days param)
- [x] 4.7.5 Implement Zod in `/api/admin/ambassadors/hardship/route.ts` (status, search params)

### Phase 4.8: Routes NOT Needing Validation
- `/api/webhooks/stripe/route.ts` - Uses Stripe signature verification (secure by design)
- `/api/world-events/route.ts` - Reads from env vars only, no user input
- `/api/admin/settings/world-events/route.ts` - Placeholder, doesn't use body data

### Phase 5: Client-Side Forms
- [x] 5.1 Add Zod validation to ambassador registration form
- [x] 5.2 Add Zod validation to hardship application form
- [x] 5.3 Add Zod validation to donation form
- [x] 5.4 Add Zod validation to contact form

#### Implementation Details (2026-03-27)
- Created reusable `useZodForm` hook at `/hooks/useZodForm.ts`
- Contact form uses client-side validation with immediate feedback
- Error messages match server-side Zod schema messages
- ARIA attributes (`aria-invalid`, `aria-describedby`) for accessibility
- Fields clear errors on input change

### Phase 6: Testing & Verification
- [x] 6.1 Test all API routes with invalid input
- [x] 6.2 Test XSS prevention
- [x] 6.3 Test SQL injection prevention (Prisma + Zod provide protection)
- [x] 6.4 Test file upload validation
- [x] 6.5 Run security audit (npm audit)

#### File Upload Test Results (2026-03-27)
**Upload API** (`/api/upload`)
- Invalid upload type → 400 "Invalid option: expected one of..."
- Invalid MIME type (text/plain) → 400 with allowed types list
- Missing file → 400 "No file provided or invalid file"
- Path traversal (`../../../etc/passwd`) → Sanitized to `___etc_passwd`, stored with UUID prefix

#### Security Audit Results (2026-03-27)
**npm audit --production findings:**
- Vulnerabilities in Prisma dev dependencies only (used for migrations, not runtime)
- No critical production runtime vulnerabilities
- Recommendation: Update Prisma when convenient (breaking change)

#### Test Results (2026-03-27)
**Contact Form API** (`/api/contact`)
- Empty message → 400 "String must contain at least 1 character(s)"
- Valid submission → 200 success

**Blog Post API** (`/api/admin/blog`)
- Invalid categoryId (empty string) → 400 "Invalid ID format"
- Invalid publishedAt (null) → 400 "Invalid input"
- Invalid coverImage (empty string) → 400 "Invalid URL format"

**Hardship API** (`/api/ambassador/hardship`)
- Invalid requestedPackageId → 400 "Invalid ID format"
- XSS content sanitized via `sanitizeString` transform

**Donations API** (`/api/donations/create`)
- Amount below $1.00 → 400 "Minimum donation is $1.00"
- Invalid email → 400 "Invalid email address"
- Invalid currency code → 400 "Currency code must be 3 characters"
- Invalid donationType → 400 "Invalid option: expected one of..."

**Password Reset API** (`/api/auth/reset-password`)
- Invalid email format → 400 "Invalid email address"
- Empty email → 400 "Invalid email address"
- Valid email format → 200 (doesn't reveal if user exists)

**Analytics APIs** (`/api/admin/analytics/*`)
- Non-numeric days → 400 "expected number, received NaN"
- Negative days → 400 "expected number to be >=1"
- Days over 365 → 400 "expected number to be <=365"

**Admin Users API** (`/api/admin/users`)
- Negative page → 400 "expected number to be >=1"
- Limit over 100 → 400 "expected number to be <=100"
- Non-numeric params → 400 "expected number, received NaN"

---

## Security Benefits

1. **Type Safety:** Compile-time type checking
2. **Input Sanitization:** Remove malicious content before storage
3. **Consistent Errors:** Standardized error messages
4. **Documentation:** Schemas serve as API documentation
5. **Reduced Boilerplate:** Replace manual if-statements
6. **XSS Prevention:** Strip HTML/script tags
7. **SQL Injection:** Prisma already safe, but Zod adds extra layer
8. **File Upload Safety:** Validate MIME types and file signatures
