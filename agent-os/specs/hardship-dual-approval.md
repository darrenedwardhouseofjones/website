# Hardship Dual-Approval System

## Overview

A secure hardship grant system for Peace Ambassador membership. Admins nominate individuals for hardship grants (first approval), requiring a **second admin to verify** before the applicant receives a magic link and promo code. The user goes through the same checkout flow, manually entering their promo code on the payment screen. The system ensures portal sync occurs regardless of payment amount.

---

## Problem Statement

### Current Issues
1. **No portal sync for $0/hardship registrations** - Portal sync only triggers via Stripe webhook, which doesn't fire for free registrations
2. **Single admin approval** - One admin can approve hardship without oversight
3. **No user-facing checkout** - Hardship approval auto-creates ambassadors, bypassing the checkout flow
4. **Hardcoded email templates** - Admins cannot edit email content without code changes
5. **No promo code system** - No mechanism for free or discounted registrations
6. **No phone field** - Phone is not collected during registration

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                      ADMIN 1 - NOMINATE (First Approval)            │
│  Admin creates hardship application                                │
│  (enters: firstName, lastName, email, dob, country, package)       │
│  This IS the first approval - admin is vouching for the person     │
│  Status: NOMINATED                                                  │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    ADMIN 2 - VERIFY (Second Approval)               │
│  Second admin (different from nominator) verifies the nomination   │
│  System generates magic link + promo code                           │
│  Status: APPROVED                                                   │
│  Email sent to applicant with magic link + promo code               │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    APPLICANT COMPLETES DETAILS                      │
│  Clicks magic link → /join/payment?hs_id=UUID                      │
│  Form pre-filled with locked details (name, email, dob, country)   │
│  User adds: photo (required) + phone (optional)                    │
│  Clicks "Continue" to proceed to payment                           │
│  Clicks "Continue"                                                  │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PAYMENT SCREEN - PROMO CODE                      │
│  User enters promo code: HARD-2026-032324                           │
│  Balance: $99.00 → $0.00                                           │
│  Clicks "Pay Now"                                                   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     REGISTRATION COMPLETE                           │
│  paymentStatus: COMPLETED                                          │
│  Portal sync triggered (same as paid registrations)                │
│  Ambassador created in portal + local DB                            │
│  Confirmation email sent to user                                    │
│  Status: COMPLETED                                                  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema Changes

### Updated HardshipApplication Model

```prisma
model hardship_applications {
  id                String   @id @default(cuid())
  applicationNumber String   @unique

  // Applicant Details (entered by nominating admin)
  firstName         String
  lastName          String
  email             String
  dateOfBirth       DateTime
  country           String
  photoPath         String?
  photoUrl          String?

  // Package awarded (not in URL, stored here)
  requestedPackageId String?

  // Application
  reason            String?  @db.Text

  // Dual Approval (Nominate + Verify)
  nominatedBy       String?  // Admin who nominated (first approval)
  nominatedAt       DateTime?
  verifiedBy        String?  // Second admin who verified (second approval)
  verifiedAt        DateTime?

  // Magic Link & Promo Code (generated on second approval)
  promoCode         String?  @unique  // e.g. "HARD-2026-032324" - user enters at checkout
  magicLinkSentAt   DateTime?
  magicLinkExpiresAt DateTime?
  magicLinkUsed     Boolean  @default(false)

  // Status
  status            String   @default("NOMINATED")  // NOMINATED → APPROVED → COMPLETED
  reviewNotes       String?  @db.Text
  declinedReason    String?  @db.Text
  declinedBy        String?

  // Completion tracking
  completedAt       DateTime?
  registrationId    String?  // Link to ambassador_registrations when completed

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  // Relations
  ambassador_packages?  ambassador_packages  @relation(fields: [requestedPackageId], references: [id])
}
```

### New Promo Codes Table

```prisma
model promo_codes {
  id              String   @id @default(cuid())
  code            String   @unique  // e.g. "HARD-2026-032324", "WELCOME50"
  name            String?
  description     String?

  // Discount
  discountType    String   // "FULL" | "PERCENTAGE" | "FIXED"
  discountValue   Int      // Amount in cents (10000 = $100) or percentage (50 = 50%)

  // Usage
  maxUses         Int?     // null = unlimited
  currentUses     Int      @default(0)
  singleUse       Boolean  @default(true)

  // Locking (for hardship codes - ensures only the approved person can use it)
  lockedEmail     String?
  lockedFirstName String?
  lockedLastName  String?
  lockedDob       DateTime?

  // Validity
  expiresAt       DateTime?
  isActive        Boolean  @default(true)

  // Source
  sourceType      String   // "HARDSHIP" | "PROMOTION"
  sourceId        String?  // Link to hardship application if applicable

  // Optional package restriction
  packageId       String?

  // Tracking
  createdBy       String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  redemptions     promo_redemptions[]
}
```

### New Promo Redemptions Table

```prisma
model promo_redemptions {
  id              String   @id @default(cuid())
  promoCodeId     String
  registrationId  String
  discountApplied Int      // Amount saved in cents
  redeemedAt      DateTime @default(now())

  promo_code      promo_codes               @relation(fields: [promoCodeId], references: [id])
  registration    ambassador_registrations  @relation(fields: [registrationId], references: [id])
}
```

### New Email Templates Table

```prisma
model email_templates {
  id          String   @id @default(cuid())
  slug        String   @unique  // "hardship-approved", "welcome", etc.
  name        String            // "Hardship Approved Email"
  subject     String            // Email subject line
  bodyHtml    String   @db.Text // HTML body with {{variables}}
  variables   String   @db.Text // JSON array of available variables
  isActive    Boolean  @default(true)
  updatedAt   DateTime @updatedAt
  updatedBy   String?
}
```

### Ambassador Registrations - Add promo code relation

```prisma
// Add to existing ambassador_registrations model:
promoCodeId      String?
promoRedemptions promo_redemptions[]
```

---

## API Endpoints

### Admin Nomination

#### POST /api/admin/ambassadors/hardship/nominate
Admin nominates someone for hardship (this IS the first approval):
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john@example.com",
  "dateOfBirth": "1990-05-15",
  "country": "US",
  "requestedPackageId": "uuid-of-individual-package",
  "reason": "Referred by local community leader"
}
```

**Validations:**
- Admin must have `admin` or `super_admin` role
- Email not already registered as ambassador
- No existing pending hardship application for this email
- Creates with status: `NOMINATED` (admin vouching = first approval)

#### POST /api/admin/ambassadors/hardship/[id]/verify
Second admin verifies the nomination (second approval):
```json
{
  "reviewNotes": "Verified with community leader"
}
```

**Validations:**
- Admin cannot be same as `nominatedBy` (different admin required)
- Application must be in `NOMINATED` status
- On verification:
  - Generates unique promo code (e.g., `HARD-2026-032324`, FULL discount, locked to applicant email)
  - Sets `magicLinkExpiresAt` to 30 days from now
  - Updates status to `APPROVED`
  - Sends magic link + promo code email to applicant

#### POST /api/admin/ambassadors/hardship/[id]/decline
Decline application (any admin at any stage):
```json
{
  "declinedReason": "Insufficient evidence of hardship"
}
```

### Promo Code Validation

#### POST /api/promo-codes/validate
Validate a promo code at checkout (user enters code manually on payment screen):
```json
{
  "code": "HARD-2026-032324",
  "packageId": "uuid",
  "memberEmail": "john@example.com",
  "memberFirstName": "John",
  "memberLastName": "Smith"
}
```

**Returns:**
```json
{
  "valid": true,
  "discountType": "FULL",
  "discountValue": 9900,
  "originalAmount": 9900,
  "discountAmount": 9900,
  "finalAmount": 0,
  "description": "Hardship grant - full coverage"
}
```

### Updated Registration API

#### POST /api/ambassador/register
Updated to handle promo codes:
```json
{
  "packageId": "uuid",
  "members": [...],
  "promoCode": "HARD-2026-032324",
  "hardshipId": "uuid"  // If coming from magic link
}
```

**New behavior:**
- If promo code provided: validate, calculate discount, apply
- If final amount is $0: set `paymentStatus: COMPLETED`, trigger portal sync immediately
- If final amount > $0: proceed to Stripe as normal
- Always sync to portal regardless of payment amount

### Magic Link Page

#### GET /join/payment?hs_id=UUID
Server-side validation:
1. Look up hardship application by `hs_id`
2. Validate: status is `APPROVED`, not expired, not used
3. Load package from application's `requestedPackageId`
4. Pre-fill form with locked details
5. Return page with locked fields + photo upload + phone

### Email Templates API

#### GET /api/admin/email-templates
List all email templates.

#### PUT /api/admin/email-templates/[slug]
Update email template (subject, body, variables).

#### POST /api/admin/email-templates/[slug]/preview
Preview email with sample data.

---

## Magic Link Flow

### URL Format
```
/join/payment?hs_id=a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

- **One parameter only** - no package ID in URL
- Package looked up from hardship application record
- UUID provides 128-bit entropy (unguessable)

### Server-Side Validation (on page load)
```typescript
const hs = await prisma.hardship_applications.findUnique({
  where: { id: hs_id },
  include: { ambassador_packages: true }
});

if (!hs) return error("Invalid link");
if (hs.status !== "APPROVED") return error("Application not approved");
if (hs.magicLinkExpiresAt < new Date()) return error("Link expired");
if (hs.magicLinkUsed) return error("Link already used");
```

### Pre-filled Form (Locked Fields)
| Field | Pre-filled | Editable |
|-------|-----------|----------|
| First Name | Yes | No (locked) |
| Last Name | Yes | No (locked) |
| Email | Yes | No (locked) |
| Date of Birth | Yes | No (locked) |
| Country | Yes | No (locked) |
| Photo | No | Yes (required) |
| Phone | No | Yes (optional) |
| Package | Auto-selected | Hidden |

### Promo Code on Payment Screen
- Payment screen has a "Promo Code" input field
- User manually types in their code (e.g., `HARD-2026-032324`)
- Code validated on blur or when "Apply" button clicked
- If valid: discount shown, total updates to $0.00
- If $0 balance: "Pay Now" button completes without Stripe
- If partial discount: remaining balance charged via Stripe as normal

### Payment Screen Promo Code UI
```
┌─────────────────────────────────────────────────────────────────────┐
│  COMPLETE YOUR REGISTRATION                                         │
│                                                                      │
│  ORDER SUMMARY                                                       │
│  1x Individual Adult ........................ $99.00                 │
│  --------------------------------------------------------            │
│  TOTAL ....................................... $99.00                 │
│                                                                      │
│  PROMO CODE                                                          │
│  ┌──────────────────────────┐  ┌──────────┐                         │
│  │ HARD-2026-032324         │  │  Apply    │                         │
│  └──────────────────────────┘  └──────────┘                         │
│                                                                      │
│  ✓ Hardship grant applied - Full coverage                           │
│                                                                      │
│  DISCOUNT ................................... -$99.00                │
│  --------------------------------------------------------            │
│  NEW TOTAL .................................. $0.00                   │
│                                                                      │
│  [Pay Now]                                                           │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Portal Sync for $0 Registrations

### Current Problem
Portal sync only happens in Stripe webhook handler. $0 registrations bypass Stripe entirely.

### Solution
Create a shared `completeRegistration()` function that:
1. Updates `paymentStatus` to `COMPLETED`
2. Generates ambassador ID
3. Sets `isVerified` to `true`
4. Triggers portal sync via `PortalSyncService`
5. Sends confirmation email

This function is called from:
- **Stripe webhook** (existing flow - paid registrations)
- **Register API** (new - $0 registrations including hardship)
- Both paths result in portal sync

### Files to Modify
- `src/app/api/ambassador/register/route.ts` - Add portal sync for $0
- `src/app/api/webhooks/stripe/route.ts` - Refactor to use shared function
- `src/app/api/admin/ambassadors/hardship/[id]/approve/route.ts` - Remove auto-creation, use magic link instead

---

## Email Templates

### Default Templates (seeded)

#### 1. hardship-approved
- Subject: `Your Peace Ambassador Application is Approved!`
- Variables: `{{firstName}}`, `{{lastName}}`, `{{magicLink}}`, `{{promoCode}}`, `{{expiryDate}}`
- Sent: When second admin approves
- Content includes:
  - Congratulations message
  - Magic link to complete registration
  - Promo code clearly displayed (e.g., `HARD-2026-032324`)
  - Instructions: "Click the link to complete your details, then enter your promo code at checkout"
  - Expiry date (30 days)

#### 2. hardship-declined
- Subject: `Update on Your Peace Ambassador Application`
- Variables: `{{firstName}}`, `{{lastName}}`, `{{declinedReason}}`
- Sent: When admin declines

#### 3. welcome-ambassador
- Subject: `Welcome to New World Alliances - Peace Ambassador`
- Variables: `{{firstName}}`, `{{lastName}}`, `{{ambassadorId}}`, `{{peaceAmbassadorNumber}}`, `{{packageName}}`
- Sent: After portal sync completes

#### 4. payment-confirmation
- Subject: `Payment Confirmed - Order {{orderNumber}}`
- Variables: `{{firstName}}`, `{{lastName}}`, `{{orderNumber}}`, `{{amount}}`, `{{packageName}}`
- Sent: After payment/registration complete

### Admin Email Template Editor
New tab in Settings page (`/admin/settings`):

| Field | Type | Description |
|-------|------|-------------|
| Subject | text input | Email subject with {{variables}} |
| Body | rich text editor | HTML body with {{variables}} |
| Variables | read-only list | Available variables for this template |
| Preview | button | Show email with sample data |

---

## Admin UI - Separate Menu Items

Two separate items in the admin sidebar/menu:

```
Admin Menu:
├── Dashboard
├── Ambassadors
├── Hardship Grants          ← Separate menu item
├── Promotions               ← Separate menu item
├── Settings
│   ├── General
│   ├── Contact
│   ├── Social
│   ├── Appearance
│   └── Email Templates
└── ...
```

### Hardship Grants Page (/admin/ambassadors/hardship)

#### Nominate Button
- Opens modal to enter applicant details
- Fields: firstName, lastName, email, dob, country, package selection, reason
- Creates with status: PENDING

#### Application Cards
Each application shows:
- Applicant name, email, country
- Requested package
- Nominated by (admin name)
- Current status badge
- Approval timeline:
  ```
  Nominated by Admin A (Mar 20) — first approval
  → Verified by Admin B (Mar 21) — second approval
  → Magic link + promo code sent (Mar 21)
  → Registration completed (Mar 22)
  ```

#### Approval Actions
- "Verify" button (disabled if same admin as nominator)
- "Decline" button (available at any stage before verified)
- Color-coded status badges:
  - NOMINATED: yellow (awaiting verification)
  - APPROVED: green (magic link sent)
  - COMPLETED: teal
  - DECLINED: red

### Promotions Page (/admin/ambassadors/promotions)

Separate admin page for creating and managing public promo codes. No approval flow - single admin creates and shares.

#### Create Promo Code
- "Create Promotion" button opens form:
  - Code name (e.g., `WELCOME50`, `LAUNCH2026`)
  - Discount type: Percentage / Fixed amount / Full (free)
  - Discount value (e.g., 50%, $25, 100%)
  - Max uses (number or unlimited)
  - Expiry date (optional)
  - Package restriction (optional - only works for specific package)

#### Promotions Table
| Column | Description |
|--------|-------------|
| Code | The promo code |
| Discount | 50% off, $25 off, FREE |
| Uses | 45 / 100 (current / max) |
| Status | Active / Expired / Paused |
| Expiry | Mar 30, 2026 |
| Created | Admin name + date |
| Actions | Pause, Resume, Delete |

#### Actions
- Create new promo code
- Pause/resume active codes
- View usage history (who used it, when)
- Delete/deactivate codes
- Copy code to clipboard
- No approval flow needed - admin creates directly

### Settings - Email Templates Tab
New "Email Templates" tab in `/admin/settings`:
- List of all editable email templates
- Click to edit subject + body
- Rich text editor for HTML
- Variable reference panel
- Preview button
- Save button

---

## Promo Code Types Summary

### Hardship Codes
- Created through nomination → verify flow
- Locked to specific email address
- One-time use
- Emailed privately to applicant
- Always FULL discount
- Dual admin approval required
- Managed in `/admin/ambassadors/hardship`

### Promotional Codes
- Created directly by admin in `/admin/ambassadors/promotions`
- No email locking - anyone can use
- Configurable uses (1 to unlimited)
- Shared publicly (social media, events, partners)
- Configurable discount (%, fixed, or free)
- No approval flow needed
- Single admin creates

---

## Security Considerations

### 1. Promo Code Brute Forcing
**Attack:** Script tries `HARD-2026-000001`, `HARD-2026-000002`... until one works.

**Defense:**
- Rate limit `/api/promo-codes/validate` to **5 attempts per session, then 30-min lockout**
- Exponential backoff per IP address
- Redis-based rate limiter
- After 10 failed attempts on a single code, **auto-expire the code** and alert admin

### 2. Code Enumeration
**Attack:** Error messages leak info - "expired" vs "invalid" tells attacker the code exists.

**Defense:**
- Return **one generic message** for ALL failures: `"Invalid or expired promo code"`
- Don't distinguish between: wrong code, expired, wrong email, already used, max reached
- Same HTTP status (400) for every failure type

### 3. Race Condition (Double Redemption)
**Attack:** Two people submit the same single-use code simultaneously. Both get through.

**Defense:**
- Database transaction with row locking (`SELECT FOR UPDATE`)
- Atomic check-and-increment in a single Prisma interactive transaction:
```typescript
const result = await prisma.$transaction(async (tx) => {
  const code = await tx.promo_codes.findUnique({ where: { code } });
  if (code.currentUses >= code.maxUses) throw new Error("Max uses reached");
  await tx.promo_codes.update({
    where: { id: code.id },
    data: { currentUses: { increment: 1 } }
  });
  await tx.promo_redemptions.create({ data: { ... } });
  return code;
});
```

### 4. Price Manipulation
**Attack:** Attacker modifies API request to change discount amount or total.

**Defense:**
- **NEVER trust client-side price calculations**
- Client sends ONLY: `promoCode` string, `packageId`, `members[]`
- Server recalculates EVERYTHING: package price, promo discount, final amount
- Registration API ignores any `amount`, `discount`, or `total` from client
- Final amount verified server-side before creating registration

### 5. Email Spoofing (Hardship Code Theft)
**Attack:** Someone gets a hardship code from a leaked email and uses it with their own email.

**Defense:**
- Hardship codes **locked to approved email** in database
- Server validates: `member.email === promoCode.lockedEmail`
- Case-insensitive, normalized to lowercase
- If mismatch: generic "Invalid promo code" (no info leakage)

### 6. Magic Link Security
**Attack:** Guessing UUIDs or timing attacks.

**Defense:**
- UUID v4 = 122 bits of entropy = 5.3 × 10^36 combinations (impossible)
- **Constant-time comparison** for UUID validation
- 30-day expiry
- One-time use - marked `magicLinkUsed: true` after redemption
- Rate limit magic link page loads (10 per minute per IP)

### 7. Admin Impersonation
**Attack:** Gaining admin access to create fake hardship grants.

**Defense:**
- Two different admins required (nominator ≠ verifier)
- Every action logged with: admin ID, timestamp, IP address
- Full audit trail visible to all admins
- Session-based auth via NextAuth
- Role check on every admin endpoint (`admin` or `super_admin`)

### 8. SQL Injection / XSS
**Attack:** Entering `'; DROP TABLE promo_codes; --` or `<script>` as promo code.

**Defense:**
- Zod schema validation - promo code must match regex pattern
- Prisma parameterized queries prevent SQL injection
- React auto-escapes rendered content

### 9. Parameter Tampering
**Attack:** Changing `hardshipId`, `packageId` in request to get a more expensive package free.

**Defense:**
- `hardshipId` validated server-side: must exist, must be APPROVED
- `packageId` validated against hardship record - can't upgrade
- Promo code checked against specific package restriction

### 10. Promotion Abuse (Multi-Account)
**Attack:** Creating 100 fake emails to use a limited promo code 100 times.

**Defense:**
- Track usage per email in `promo_redemptions`
- For hardship: already locked to one email
- Optional: email verification before code redemption
- Optional: per-IP limits for anonymous public codes

### 11. API Abuse
**Attack:** Hitting validation endpoint thousands of times.

**Defense:**
- Redis rate limiting: 5 requests/min per IP for promo validation
- 20 requests/min per IP for general API
- Same response time for valid/invalid (no timing difference)
- Log all validation attempts

### Security Implementation Checklist

| # | Measure | Where | Priority |
|---|---------|-------|----------|
| 1 | Server-side price calculation | Register API | Critical |
| 2 | Atomic promo code redemption (transaction) | Register API | Critical |
| 3 | Rate limiting on promo validation | API middleware | Critical |
| 4 | Generic error messages | Validate API | Critical |
| 5 | Email locking for hardship codes | Validate API | Critical |
| 6 | Zod validation on all inputs | All APIs | Critical |
| 7 | Admin role checks | All admin APIs | Critical |
| 8 | Different admin for verify | Verify API | High |
| 9 | Audit logging | All admin actions | High |
| 10 | Magic link expiry + one-time use | Payment page | High |
| 11 | Constant-time UUID comparison | Payment page | Medium |
| 12 | HTTPS only, secure cookies | Infrastructure | Medium |
| 13 | Auto-expire code after 10 failed attempts | Validate API | Medium |
| 14 | Per-email redemption tracking | Promotions | Low |

---

## Tasks

### Phase 1: Database Schema
- [x] 1.1 Update `hardship_applications` model with dual-approval fields
- [x] 1.2 Create `promo_codes` model
- [x] 1.3 Create `promo_redemptions` model
- [x] 1.4 Create `email_templates` model
- [x] 1.5 Add promo code relation to `ambassador_registrations`
- [x] 1.6 Add phone field to `ambassadors` model
- [x] 1.7 Add T&Cs acceptance fields to `ambassador_registrations` (`acceptedTerms`, `acceptedTermsAt`, `acceptedTermsVersion`)
- [x] 1.8 Run migration
- [x] 1.9 Seed default email templates

### Phase 2: Portal Sync Fix
- [x] 2.1 Create shared `completeRegistration()` function
- [x] 2.2 Update register API to trigger portal sync for $0
- [x] 2.3 Refactor Stripe webhook to use shared function
- [x] 2.4 Test portal sync for both paid and $0 registrations

### Phase 3: Dual Approval Backend
- [x] 3.1 Create nomination API endpoint (nomination = first approval)
- [x] 3.2 Create verify API endpoint (verification = second approval, generates promo code + magic link)
- [x] 3.3 Create decline API endpoint
- [x] 3.4 Update admin notification emails for each stage

### Phase 4: Promo Code System
- [x] 4.1 Create promo code validation API
- [x] 4.2 Update register API to accept and apply promo codes
- [x] 4.3 Create promo code redemption tracking
- [x] 4.4 Add promo code creation on hardship approval

### Phase 4.5: Security Hardening
- [x] 4.5.1 Add rate limiting to promo code validation endpoint (Redis)
- [x] 4.5.2 Implement atomic promo code redemption with row locking
- [x] 4.5.3 Return generic error messages for all validation failures
- [x] 4.5.4 Server-side price recalculation (never trust client amounts)
- [x] 4.5.5 Email locking validation for hardship codes
- [x] 4.5.6 Auto-expire codes after 10 failed attempts
- [x] 4.5.7 Audit logging for all admin actions

### Phase 5: Magic Link & Checkout
- [x] 5.1 Update payment page to accept `hs_id` parameter
- [x] 5.2 Server-side validation of magic link
- [x] 5.3 Pre-fill form with locked fields (name, email, dob, country)
- [x] 5.4 Add photo upload (required) + phone (optional) to details form
- [x] 5.5 Add T&Cs checkbox to details form (required before continuing)
- [x] 5.6 Add "Promo Code" input to payment screen
- [x] 5.7 Validate promo code on Apply, update total dynamically
- [x] 5.8 Handle $0 balance - skip Stripe, complete registration
- [x] 5.9 Mark magic link as used on completion

### Phase 6: Email Templates
- [x] 6.1 Create email template CRUD API
- [x] 6.2 Create email template editor UI in settings
- [x] 6.3 Migrate hardcoded templates to database
- [x] 6.4 Add template preview functionality
- [x] 6.5 Seed default templates

### Phase 7: Admin UI
- [x] 7.1 Update hardship management page with nomination modal (separate menu item)
- [x] 7.2 Add verify button with admin validation (different admin from nominator)
- [x] 7.3 Show approval timeline on application cards
- [x] 7.4 Create promotions management page (separate menu item from hardship)
- [x] 7.5 Create promotion code form (code, discount, uses, expiry)
- [x] 7.6 Show promotions table with usage stats, pause/resume/delete
- [x] 7.7 Add email templates tab to settings page
- [x] 7.8 Update hardship detail page with full audit trail

### Phase 7.5: Terms & Conditions Pages
- [x] 7.9 Create `/terms` public page (Terms & Conditions)
- [x] 7.10 Create `/privacy` public page (Privacy Policy)
- [x] 7.11 Make T&Cs content editable via admin settings
- [x] 7.12 Add T&Cs checkbox to join/payment details form
- [x] 7.13 Server-side validation of T&Cs acceptance in register API

### Phase 8: Testing
- [x] 8.1 Test nomination → verify → magic link flow
- [ ] 8.2 Test magic link validation (expired, used, invalid)
- [x] 8.3 Test portal sync for $0 hardship registration ✓ (PA# PAMB-2026-109387, portal returned 201)
- [x] 8.4 Test promo code locking (wrong email rejected)
- [x] 8.5 Test promo code manually entered on payment screen
- [x] 8.6 Test email template editing and preview
- [x] 8.7 Test same-admin verify prevention (nominator cannot verify own nomination)
- [ ] 8.8 Test magic link sharing protection (locked to email)
- [x] 8.9 Chrome DevTools verification of all UI changes

---

## Terms & Conditions Acceptance

All membership registrations (paid, hardship, and promotional) must accept Terms & Conditions before completing.

### Where T&Cs Appear
- **Details form** (Step 1): Checkbox at bottom of member details form
- **Required before continuing** to payment step
- Stored with registration: `acceptedTerms: true`, `acceptedTermsAt: timestamp`

### Database Field
```prisma
// Add to ambassador_registrations model:
acceptedTerms     Boolean  @default(false)
acceptedTermsAt   DateTime?
acceptedTermsVersion String?  // Version of T&Cs accepted (for future updates)
```

### UI Placement
On the details form, below the last member and before the "Continue" button:
```
┌─────────────────────────────────────────────────────────────────────┐
│  ☐ I agree to the Terms & Conditions and Privacy Policy            │
│                                                                      │
│  [Continue to Payment]  ← Disabled until checkbox is checked        │
└─────────────────────────────────────────────────────────────────────┘
```

### Terms & Conditions Content
- T&Cs page at `/terms` (public page)
- Privacy Policy page at `/privacy` (public page)
- Content editable by admin via CMS or settings
- Versioned - if T&Cs updated, existing registrations keep the version they agreed to
- Link opens in new tab so user doesn't lose form progress

### Validation
- Server-side validation: `acceptedTerms` must be `true` in request body
- If not accepted: registration rejected with `"You must accept the Terms & Conditions"`
- Zod schema validates the field exists and is `true`

---

## Status Flow

```
NOMINATED ──────────→ APPROVED ──────────→ COMPLETED
  │ (Admin 1 vouches)     │ (Admin 2 verifies)     │ (User completes checkout)
  │                       │                        │
  │                       ├─ Promo code generated  ├─ Portal sync triggered
  │                       ├─ Magic link created    ├─ Ambassador created
  │                       ├─ Email sent            ├─ Confirmation email sent
  │                       └─ Expires after 30 days └─ Magic link marked used
  │
  └───→ DECLINED (any admin, any stage before APPROVED)
```

---

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── admin/ambassadors/hardship/
│   │   │   ├── nominate/route.ts          # Admin nomination (first approval)
│   │   │   ├── [id]/
│   │   │   │   ├── verify/route.ts       # Admin verify (second approval) + promo code
│   │   │   │   └── decline/route.ts       # Decline
│   │   ├── promo-codes/
│   │   │   └── validate/route.ts          # Promo code validation
│   │   ├── admin/email-templates/
│   │   │   ├── route.ts                   # List + update templates
│   │   │   └── [slug]/preview/route.ts    # Preview template
│   │   └── ambassador/register/route.ts   # Updated for promo codes
│   └── admin/
│       ├── ambassadors/hardship/          # Hardship (separate menu item)
│       ├── ambassadors/promotions/        # Promotions (separate menu item)
│       └── settings/
│           └── EmailTemplatesTab.tsx       # New tab
├── lib/
│   ├── services/
│   │   ├── promo-code-service.ts          # Promo code CRUD
│   │   ├── registration-completion.ts     # Shared portal sync function
│   │   └── email-template-service.ts      # Template rendering
│   └── email/
│       └── service.ts                     # Updated to use DB templates
└── components/
    └── admin/
        ├── hardship/
        │   ├── NominateModal.tsx
        │   ├── ApprovalTimeline.tsx
        │   └── VerifyActions.tsx
        └── settings/
            └── EmailTemplateEditor.tsx
```
