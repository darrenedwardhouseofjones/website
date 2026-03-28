# Hardship Dual-Approval System

## Overview

A secure hardship grant system for Peace Ambassador membership. Admins nominate individuals for hardship grants, requiring **two separate admin approvals** before the applicant receives a magic link to complete their free registration. The system ensures portal sync occurs regardless of payment amount.

---

## Problem Statement

### Current Issues
1. **No portal sync for $0/hardship registrations** - Portal sync only triggers via Stripe webhook, which doesn't fire for free registrations
2. **Single admin approval** - One admin can approve hardship without oversight
3. **No user-facing checkout** - Hardship approval auto-creates ambassadors, bypassing the checkout flow
4. **Hardcoded email templates** - Admins cannot edit email content without code changes
5. **No gift/voucher system** - No mechanism for free or discounted registrations
6. **No phone field** - Phone is not collected during registration

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ADMIN NOMINATION                            │
│  Admin 1 creates hardship application                              │
│  (enters: firstName, lastName, email, dob, country, package)       │
│  Status: PENDING                                                    │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      FIRST ADMIN APPROVAL                           │
│  Admin 2 (different from nominator) reviews application            │
│  Status: FIRST_APPROVED                                             │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     SECOND ADMIN APPROVAL                           │
│  Admin 3 (different from both above) gives final approval          │
│  System generates magic link + gift code                            │
│  Status: APPROVED                                                   │
│  Email sent to applicant with magic link                            │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    APPLICANT COMPLETES FORM                         │
│  Clicks magic link → /join/payment?hs_id=UUID                      │
│  Form pre-filled with locked details                               │
│  User adds: photo (required) + phone (optional)                    │
│  Clicks "Complete Registration"                                     │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     REGISTRATION COMPLETE                           │
│  Gift code auto-applied → $0 balance                               │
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

  // Dual Approval
  nominatedBy       String?  // Admin user ID who created
  firstApprovedBy   String?  // Second admin who approved
  secondApprovedBy  String?  // Third admin who gave final approval
  firstApprovedAt   DateTime?
  secondApprovedAt  DateTime?

  // Magic Link & Gift Code (generated on second approval)
  giftCode          String?  @unique  // Internal code, user never sees
  magicLinkSentAt   DateTime?
  magicLinkExpiresAt DateTime?
  magicLinkUsed     Boolean  @default(false)

  // Status
  status            String   @default("PENDING")  // PENDING → FIRST_APPROVED → APPROVED → COMPLETED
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

### New Gift Codes Table

```prisma
model gift_codes {
  id              String   @id @default(cuid())
  code            String   @unique
  name            String?
  description     String?

  // Discount
  discountType    String   // "FULL" | "PERCENTAGE" | "FIXED"
  discountValue   Int      // Amount in cents (10000 = $100) or percentage (50 = 50%)

  // Usage
  maxUses         Int?     // null = unlimited
  currentUses     Int      @default(0)
  singleUse       Boolean  @default(true)

  // Locking (for hardship codes)
  lockedEmail     String?
  lockedFirstName String?
  lockedLastName  String?
  lockedDob       DateTime?

  // Validity
  expiresAt       DateTime?
  isActive        Boolean  @default(true)

  // Source
  sourceType      String   // "HARDSHIP" | "PROMOTION" | "GIFT"
  sourceId        String?  // Link to hardship application if applicable

  // Optional package restriction
  packageId       String?

  // Tracking
  createdBy       String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  redemptions     gift_redemptions[]
}
```

### New Gift Redemptions Table

```prisma
model gift_redemptions {
  id              String   @id @default(cuid())
  giftCodeId      String
  registrationId  String
  discountApplied Int      // Amount saved in cents
  redeemedAt      DateTime @default(now())

  gift_code       gift_codes                @relation(fields: [giftCodeId], references: [id])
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

### Ambassador Registrations - Add gift code relation

```prisma
// Add to existing ambassador_registrations model:
giftCodeId       String?
giftRedemptions  gift_redemptions[]
```

---

## API Endpoints

### Admin Nomination

#### POST /api/admin/ambassadors/hardship/nominate
Admin creates a hardship nomination:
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
- Creates with status: `PENDING`

#### POST /api/admin/ambassadors/hardship/[id]/first-approve
First approval (must be different admin from nominator):
```json
{
  "reviewNotes": "Verified with community leader"
}
```

**Validations:**
- Admin cannot be same as `nominatedBy`
- Application must be in `PENDING` status
- Updates status to `FIRST_APPROVED`

#### POST /api/admin/ambassadors/hardship/[id]/second-approve
Second/final approval (must be different from both previous admins):
```json
{
  "reviewNotes": "Approved by second reviewer"
}
```

**Validations:**
- Admin cannot be same as `nominatedBy` or `firstApprovedBy`
- Application must be in `FIRST_APPROVED` status
- On approval:
  - Generates unique gift code (FULL discount, locked to applicant email)
  - Sets `magicLinkExpiresAt` to 30 days from now
  - Updates status to `APPROVED`
  - Sends magic link email to applicant

#### POST /api/admin/ambassadors/hardship/[id]/decline
Decline application (any admin at any stage):
```json
{
  "declinedReason": "Insufficient evidence of hardship"
}
```

### Gift Code Validation

#### POST /api/gift-codes/validate
Validate a gift code at checkout:
```json
{
  "code": "HARD-XKCD7",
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
Updated to handle gift codes:
```json
{
  "packageId": "uuid",
  "members": [...],
  "giftCode": "HARD-XKCD7",
  "hardshipId": "uuid"  // If coming from magic link
}
```

**New behavior:**
- If gift code provided: validate, calculate discount, apply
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

### Gift Code Auto-Applied
- Code applied automatically, user never sees it
- Total shown as $0.00 or "FREE"
- Button text: "Complete Registration" (not "Pay")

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
- Variables: `{{firstName}}`, `{{lastName}}`, `{{magicLink}}`, `{{expiryDate}}`
- Sent: When second admin approves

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

## Admin UI Changes

### Hardship Management Page (/admin/ambassadors/hardship)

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
  Nominated by Admin A (Mar 20)
  → First approved by Admin B (Mar 21)
  → Second approved by Admin C (Mar 22)
  → Magic link sent (Mar 22)
  → Registration completed (Mar 23)
  ```

#### Approval Actions
- "First Approve" button (disabled if same admin as nominator)
- "Second Approve" button (disabled if same as previous admins)
- "Decline" button (available at any stage)
- Color-coded status badges:
  - PENDING: yellow
  - FIRST_APPROVED: blue
  - APPROVED: green
  - COMPLETED: teal
  - DECLINED: red

### Settings - Email Templates Tab
New "Email Templates" tab in `/admin/settings`:
- List of all editable email templates
- Click to edit subject + body
- Rich text editor for HTML
- Variable reference panel
- Preview button
- Save button

---

## Security Considerations

### Dual Approval
- Three different admin IDs required (nominator + 2 approvers)
- Prevents single admin from creating fake hardship grants
- Audit trail of who nominated, who approved

### Magic Link Security
- 128-bit UUID (unguessable)
- Locked to applicant's email address
- One-time use (marked as used after registration)
- Expires after 30 days
- No package info in URL (looked up server-side)
- Pre-filled fields are read-only (cannot change name/email/dob)

### Gift Code Security
- Internal code, user never sees or enters it
- Auto-applied via magic link
- Locked to specific email address
- One-time use
- Tracks which hardship application it came from

### Rate Limiting
- Nomination: 10 per admin per hour
- Approval: 20 per admin per hour
- Magic link validation: 5 attempts per link

---

## Tasks

### Phase 1: Database Schema
- [ ] 1.1 Update `hardship_applications` model with dual-approval fields
- [ ] 1.2 Create `gift_codes` model
- [ ] 1.3 Create `gift_redemptions` model
- [ ] 1.4 Create `email_templates` model
- [ ] 1.5 Add gift code relation to `ambassador_registrations`
- [ ] 1.6 Add phone field to `ambassadors` model
- [ ] 1.7 Run migration
- [ ] 1.8 Seed default email templates

### Phase 2: Portal Sync Fix
- [ ] 2.1 Create shared `completeRegistration()` function
- [ ] 2.2 Update register API to trigger portal sync for $0
- [ ] 2.3 Refactor Stripe webhook to use shared function
- [ ] 2.4 Test portal sync for both paid and $0 registrations

### Phase 3: Dual Approval Backend
- [ ] 3.1 Create nomination API endpoint
- [ ] 3.2 Create first-approve API endpoint
- [ ] 3.3 Create second-approve API endpoint (generates gift code + magic link)
- [ ] 3.4 Create decline API endpoint
- [ ] 3.5 Update admin notification emails for each stage

### Phase 4: Gift Code System
- [ ] 4.1 Create gift code validation API
- [ ] 4.2 Update register API to accept and apply gift codes
- [ ] 4.3 Create gift code redemption tracking
- [ ] 4.4 Add gift code creation on hardship approval

### Phase 5: Magic Link & Checkout
- [ ] 5.1 Update payment page to accept `hs_id` parameter
- [ ] 5.2 Server-side validation of magic link
- [ ] 5.3 Pre-fill form with locked fields
- [ ] 5.4 Add photo upload + phone field
- [ ] 5.5 Auto-apply gift code on form submit
- [ ] 5.6 Show $0 / FREE for hardship registrations
- [ ] 5.7 Mark magic link as used on completion

### Phase 6: Email Templates
- [ ] 6.1 Create email template CRUD API
- [ ] 6.2 Create email template editor UI in settings
- [ ] 6.3 Migrate hardcoded templates to database
- [ ] 6.4 Add template preview functionality
- [ ] 6.5 Seed default templates

### Phase 7: Admin UI
- [ ] 7.1 Update hardship management page with nomination modal
- [ ] 7.2 Add dual-approval buttons with admin validation
- [ ] 7.3 Show approval timeline on application cards
- [ ] 7.4 Add email templates tab to settings page
- [ ] 7.5 Update hardship detail page with full audit trail

### Phase 8: Testing
- [ ] 8.1 Test nomination → dual approval → magic link flow
- [ ] 8.2 Test magic link validation (expired, used, invalid)
- [ ] 8.3 Test portal sync for $0 hardship registration
- [ ] 8.4 Test gift code locking (wrong email rejected)
- [ ] 8.5 Test email template editing and preview
- [ ] 8.6 Test same-admin approval prevention
- [ ] 8.7 Test magic link sharing protection
- [ ] 8.8 Chrome DevTools verification of all UI changes

---

## Status Flow

```
PENDING ──────────→ FIRST_APPROVED ──────────→ APPROVED ──────────→ COMPLETED
  │                      │                        │
  │                      │                        ├─ Gift code generated
  │                      │                        ├─ Magic link created
  │                      │                        ├─ Email sent to applicant
  │                      │                        └─ Expires after 30 days
  │                      │
  └───→ DECLINED ←──────┘

At any stage: DECLINED (with reason)
```

---

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── admin/ambassadors/hardship/
│   │   │   ├── nominate/route.ts          # Admin nomination
│   │   │   ├── [id]/
│   │   │   │   ├── first-approve/route.ts # First approval
│   │   │   │   ├── second-approve/route.ts # Second approval + magic link
│   │   │   │   └── decline/route.ts       # Decline
│   │   ├── gift-codes/
│   │   │   └── validate/route.ts          # Gift code validation
│   │   ├── admin/email-templates/
│   │   │   ├── route.ts                   # List + update templates
│   │   │   └── [slug]/preview/route.ts    # Preview template
│   │   └── ambassador/register/route.ts   # Updated for gift codes
│   └── admin/
│       ├── ambassadors/hardship/          # Updated hardship management
│       └── settings/
│           └── EmailTemplatesTab.tsx       # New tab
├── lib/
│   ├── services/
│   │   ├── gift-code-service.ts           # Gift code CRUD
│   │   ├── registration-completion.ts     # Shared portal sync function
│   │   └── email-template-service.ts      # Template rendering
│   └── email/
│       └── service.ts                     # Updated to use DB templates
└── components/
    └── admin/
        ├── hardship/
        │   ├── NominateModal.tsx
        │   ├── ApprovalTimeline.tsx
        │   └── DualApprovalActions.tsx
        └── settings/
            └── EmailTemplateEditor.tsx
```
