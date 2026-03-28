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

### Dual Approval
- Two different admin IDs required (nominator + verifier)
- Nomination IS the first approval - admin vouches for the person
- Verification is the second approval - different admin confirms
- Prevents single admin from creating fake hardship grants
- Audit trail of who nominated and who verified

### Magic Link Security
- 128-bit UUID (unguessable)
- Locked to applicant's email address
- One-time use (marked as used after registration)
- Expires after 30 days
- No package info in URL (looked up server-side)
- Pre-filled fields are read-only (cannot change name/email/dob)

### Promo Code Security
- User receives promo code in approval email (e.g., `HARD-2026-032324`)
- User manually enters code on payment screen
- Code validated against applicant's email (locked to specific person)
- If email doesn't match: code rejected with "This code is not valid for your account"
- One-time use (marked as used after successful registration)
- Expires after 30 days
- Tracks which hardship application it came from
- Even if code is shared, it only works for the approved applicant's email

### Rate Limiting
- Nomination: 10 per admin per hour
- Approval: 20 per admin per hour
- Magic link validation: 5 attempts per link

---

## Tasks

### Phase 1: Database Schema
- [ ] 1.1 Update `hardship_applications` model with dual-approval fields
- [ ] 1.2 Create `promo_codes` model
- [ ] 1.3 Create `promo_redemptions` model
- [ ] 1.4 Create `email_templates` model
- [ ] 1.5 Add promo code relation to `ambassador_registrations`
- [ ] 1.6 Add phone field to `ambassadors` model
- [ ] 1.7 Run migration
- [ ] 1.8 Seed default email templates

### Phase 2: Portal Sync Fix
- [ ] 2.1 Create shared `completeRegistration()` function
- [ ] 2.2 Update register API to trigger portal sync for $0
- [ ] 2.3 Refactor Stripe webhook to use shared function
- [ ] 2.4 Test portal sync for both paid and $0 registrations

### Phase 3: Dual Approval Backend
- [ ] 3.1 Create nomination API endpoint (nomination = first approval)
- [ ] 3.2 Create verify API endpoint (verification = second approval, generates promo code + magic link)
- [ ] 3.3 Create decline API endpoint
- [ ] 3.4 Update admin notification emails for each stage

### Phase 4: Promo Code System
- [ ] 4.1 Create promo code validation API
- [ ] 4.2 Update register API to accept and apply promo codes
- [ ] 4.3 Create promo code redemption tracking
- [ ] 4.4 Add promo code creation on hardship approval

### Phase 5: Magic Link & Checkout
- [ ] 5.1 Update payment page to accept `hs_id` parameter
- [ ] 5.2 Server-side validation of magic link
- [ ] 5.3 Pre-fill form with locked fields (name, email, dob, country)
- [ ] 5.4 Add photo upload + phone (optional) field to details form
- [ ] 5.5 Add "Promo Code" input to payment screen
- [ ] 5.6 Validate promo code on Apply, update total dynamically
- [ ] 5.7 Handle $0 balance - skip Stripe, complete registration
- [ ] 5.8 Mark magic link as used on completion

### Phase 6: Email Templates
- [ ] 6.1 Create email template CRUD API
- [ ] 6.2 Create email template editor UI in settings
- [ ] 6.3 Migrate hardcoded templates to database
- [ ] 6.4 Add template preview functionality
- [ ] 6.5 Seed default templates

### Phase 7: Admin UI
- [ ] 7.1 Update hardship management page with nomination modal (separate menu item)
- [ ] 7.2 Add verify button with admin validation (different admin from nominator)
- [ ] 7.3 Show approval timeline on application cards
- [ ] 7.4 Create promotions management page (separate menu item from hardship)
- [ ] 7.5 Create promotion code form (code, discount, uses, expiry)
- [ ] 7.6 Show promotions table with usage stats, pause/resume/delete
- [ ] 7.7 Add email templates tab to settings page
- [ ] 7.8 Update hardship detail page with full audit trail

### Phase 8: Testing
- [ ] 8.1 Test nomination → verify → magic link flow
- [ ] 8.2 Test magic link validation (expired, used, invalid)
- [ ] 8.3 Test portal sync for $0 hardship registration
- [ ] 8.4 Test promo code locking (wrong email rejected)
- [ ] 8.5 Test promo code manually entered on payment screen
- [ ] 8.6 Test email template editing and preview
- [ ] 8.7 Test same-admin verify prevention (nominator cannot verify own nomination)
- [ ] 8.8 Test magic link sharing protection (locked to email)
- [ ] 8.9 Chrome DevTools verification of all UI changes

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
