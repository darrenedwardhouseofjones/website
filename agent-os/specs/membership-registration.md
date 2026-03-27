# Peace Ambassador Registration System

## Overview

A one-time registration system allowing individuals and families to become Peace Ambassadors with New World Alliances. Includes **Pay It Forward** option to sponsor those facing hardship.

---

## Pricing Tiers

| Tier | Price | Description |
|------|-------|-------------|
| Individual Adult | $99.00 | Single adult Peace Ambassador |
| Senior (65+) | $49.99 | Discounted for seniors |
| Family - Basic | TBD | 2 adults + 2 children |
| Family - Extended | TBD | 2 adults + 3 children (1 extra child) |

---

## Pay It Forward Scheme

### Overview
When purchasing Peace Ambassador status, users can optionally sponsor someone less fortunate by purchasing **packages** (not just individual spots).

### Package-Based Pay It Forward
Purchasers can select which **package** to pay forward:
- Individual ($99) - Single adult membership
- Senior ($49.99) - Senior (65+) membership
- Family Basic (TBD) - 2 adults + 2 children
- Family Extended (TBD) - 2 adults + 3 children

When a hardship applicant is approved, they receive the **same package** that was sponsored.

### On Payment Screen
```
┌─────────────────────────────────────────────────────────────┐
│  PAY IT FORWARD                                              │
│  Help someone less fortunate become a Peace Ambassador      │
│                                                              │
│  Sponsor a membership package for someone in need:          │
│                                                              │
│  [No thanks]                                                 │
│  [+ Individual ($99)]  [+ Senior ($49.99)]                  │
│  [+ Family Basic ($XXX)]  [+ Family Extended ($XXX)]        │
│                                                              │
│  💝 Current Pool:                                           │
│     • 8 Individual spots available                          │
│     • 2 Senior spots available                              │
│     • 1 Family Basic available                              │
└─────────────────────────────────────────────────────────────┘
```

### Public Pool Display
- Show on `/join` page: "💝 XX Pay It Forward spots available for hardship applicants"
- Break down by package type
- Updated in real-time as credits are added/used

---

## Hardship Application Flow

### User Applies
1. On `/join` page, user sees "Can't afford it? Apply under hardship"
2. Clicks link to `/join/hardship`
3. Selects which **package** they need (Individual, Senior, Family, etc.)
4. Fills in application form:
   - Personal details (name, email, DOB, country, photo)
   - For family packages: details for all family members
   - Hardship reason (textarea)
   - Supporting documentation (optional)
5. Submits application

### Admin Reviews
1. Notification of new hardship application
2. Admin reviews in dashboard:
   - View applicant details
   - See which package was requested
   - Check pool availability for that package type
   - Review hardship reason
   - Check documentation
3. Decision: Approve / Decline / Request More Info

### On Approval
1. System checks Pay It Forward pool for **matching package**
2. If matching credit available:
   - Assigns credit to applicant
   - Creates Peace Ambassador profile(s) matching the package
   - For family packages: creates profiles for all family members
   - Sends welcome email (no payment required)
3. If no matching credit:
   - Admin can choose to:
     - Waitlist until matching credit available
     - Offer a different available package
     - Manually approve without credit (admin override)

---

## User Flow

### 1. Homepage Entry
- "Join Our Mission" section replaces/alongside "Support Us"
- "Join Now" CTA button linking to `/join`

### 2. Join Page (/join)
```
┌─────────────────────────────────────────────────────────────┐
│  BECOME A PEACE AMBASSADOR                                  │
│  Join our global community for peace and sovereignty        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  SELECT YOUR PACKAGE                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
│  │ INDIVIDUAL   │ │ SENIOR       │ │ FAMILY       │         │
│  │ $99          │ │ $49.99       │ │ From $XXX    │         │
│  │ 1 Adult      │ │ 65+ years    │ │ 2A + 2C     │         │
│  └──────────────┘ └──────────────┘ └──────────────┘         │
│                                                              │
│  ADD FAMILY MEMBERS (if family selected)                    │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Member 1 (Adult)                              [Remove]  ││
│  │ First Name: ___________ Last Name: ___________          ││
│  │ Email: ________________ DOB: ____/____/____             ││
│  │ Country: [Dropdown ▼]                                   ││
│  │ Photo: [Upload Photo]                                   ││
│  └─────────────────────────────────────────────────────────┘│
│  [+ Add Another Member]                                      │
│                                                              │
│  ORDER SUMMARY                                               │
│  1x Individual Adult ........................ $99.00        │
│  ------------------------------------------------           │
│  TOTAL ....................................... $99.00        │
│                                                              │
│  💝 Can't afford it? [Apply under hardship]                  │
│                                                              │
│  [Continue to Payment]                                       │
└─────────────────────────────────────────────────────────────┘
```

### 3. Payment Page (/join/payment)
```
┌─────────────────────────────────────────────────────────────┐
│  COMPLETE YOUR REGISTRATION                                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  PAY IT FORWARD                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ ☐ Assist those less fortunate to become a Peace         ││
│  │   Ambassador                                            ││
│  │                                                          ││
│  │ Add a sponsored spot for someone in need:               ││
│  │ [No thanks] [+1 Spot ($99)] [+2 Spots ($198)]           ││
│  │                                                          ││
│  │ 💝 Current Pool: 12 Pay It Forward spots available      ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│  PAYMENT METHOD                                              │
│  ┌────────────────┐ ┌────────────────┐                      │
│  │ 💳 Card        │ │ 🅿️ PayPal      │                      │
│  └────────────────┘ └────────────────┘                      │
│                                                              │
│  CARD DETAILS (Stripe)                                       │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Card Number: 4242 4242 4242 4242                        ││
│  │ Expiry: 12/25    CVV: 123                               ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│  or pay with:                                                │
│  [🍎 Apple Pay]  [🔷 Google Pay]                            │
│                                                              │
│  ORDER TOTAL                                                 │
│  1x Individual Adult ........................ $99.00        │
│  1x Pay It Forward ......................... $99.00        │
│  ------------------------------------------------           │
│  TOTAL ....................................... $198.00       │
│                                                              │
│  [Complete Registration]                                     │
└─────────────────────────────────────────────────────────────┘
```

### 4. Confirmation Page (/join/confirmation)
- Thank you message
- Membership details
- Next steps
- Welcome email sent

---

## Required Fields Per Member

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| First Name | text | Yes | |
| Last Name | text | Yes | |
| Email | email | Yes | Unique per member |
| Date of Birth | date | Yes | Used for senior verification |
| Country | select | Yes | Country dropdown |
| Photo | file | Yes | Face and shoulders, clear photo |

---

## Database Schema

### AmbassadorPackage
```prisma
model AmbassadorPackage {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String
  price       Decimal  @db.Decimal(10, 2)
  currency    String   @default("USD")
  adults      Int      @default(1)
  children    Int      @default(0)
  maxChildren Int?
  minAge      Int?
  maxAge      Int?     // For senior discount
  isActive    Boolean  @default(true)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  registrations AmbassadorRegistration[]

  @@map("ambassador_packages")
}
```

### AmbassadorRegistration
```prisma
model AmbassadorRegistration {
  id               String   @id @default(cuid())
  orderNumber      String   @unique
  packageId        String
  package          AmbassadorPackage @relation(fields: [packageId], references: [id])
  totalAmount      Decimal  @db.Decimal(10, 2)
  currency         String   @default("USD")
  paymentStatus    PaymentStatus @default(PENDING)
  paymentMethod    String?
  stripePaymentId  String?
  paypalOrderId    String?

  // Pay It Forward
  payItForwardQty  Int      @default(0)  // Number of spots purchased for others
  payItForwardAmt  Decimal  @default(0) @db.Decimal(10, 2)

  paidAt           DateTime?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  members          AmbassadorProfile[]
  payItForwardCredits PayItForwardCredit[]

  @@map("ambassador_registrations")
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}
```

### AmbassadorProfile
```prisma
model AmbassadorProfile {
  id               String   @id @default(cuid())
  registrationId   String?
  registration     AmbassadorRegistration? @relation(fields: [registrationId], references: [id], onDelete: SetNull)
  userId           String?  // Link to User if they create account
  user             User?    @relation(fields: [userId], references: [id])

  firstName        String
  lastName         String
  email            String   @unique
  dateOfBirth      DateTime
  country          String
  photoPath        String?  // MinIO path
  photoUrl         String?  // Public URL

  // Status
  isVerified       Boolean  @default(false)
  status           AmbassadorStatus @default(ACTIVE)

  // Hardship tracking
  isHardship       Boolean  @default(false)
  hardshipApplicationId String?

  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@map("ambassador_profiles")
}

enum AmbassadorStatus {
  ACTIVE
  EXPIRED
  SUSPENDED
  CANCELLED
}
```

### PayItForwardCredit
```prisma
model PayItForwardCredit {
  id             String   @id @default(cuid())
  registrationId String   // Who purchased this credit
  registration   AmbassadorRegistration @relation(fields: [registrationId], references: [id])

  // Package being sponsored
  packageId      String   // Which package was paid forward
  package        AmbassadorPackage @relation(fields: [packageId], references: [id])

  amount         Decimal  @db.Decimal(10, 2)  // Original purchase amount
  currency       String   @default("USD")

  // Status
  status         CreditStatus @default(AVAILABLE)
  usedById       String?   // AmbassadorProfile that used this credit
  usedBy         AmbassadorProfile? @relation(fields: [usedById], references: [id])
  usedAt         DateTime?

  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("pay_it_forward_credits")
}

enum CreditStatus {
  AVAILABLE    // Ready to be assigned
  RESERVED     // Held for approved hardship applicant
  USED         // Assigned to someone
  EXPIRED      // No longer valid
}
```

### HardshipApplication
```prisma
model HardshipApplication {
  id          String   @id @default(cuid())
  applicationNumber String @unique

  // Applicant Details
  firstName   String
  lastName    String
  email       String
  dateOfBirth DateTime
  country     String
  photoPath   String?
  photoUrl    String?

  // Requested Package (what they need)
  requestedPackageId String?  // Which package they're applying for
  requestedPackage   AmbassadorPackage? @relation(fields: [requestedPackageId], references: [id])

  // Application
  reason      String   @db.Text  // Why they need hardship assistance
  documents   Json?    // Array of supporting document paths

  // Status
  status      HardshipStatus @default(PENDING)
  reviewedBy  String?  // Admin user ID
  reviewedAt  DateTime?
  reviewNotes String?  @db.Text

  // If approved
  assignedCreditId String?  // PayItForwardCredit used
  assignedCredit   PayItForwardCredit? @relation(fields: [assignedCreditId], references: [id])

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("hardship_applications")
}

enum HardshipStatus {
  PENDING          // Awaiting review
  UNDER_REVIEW     // Admin is reviewing
  APPROVED         // Approved, awaiting credit assignment
  CREDIT_ASSIGNED  // Credit assigned, ready to complete
  COMPLETED        // Ambassador profile created
  DECLINED         // Application declined
  MORE_INFO        // More information requested
}
```

---

## Pay It Forward Pool API

### GET /api/pay-it-forward/pool
Returns public pool information:
```json
{
  "available": 12,
  "pending": 3,
  "currency": "USD"
}
```

### GET /api/hardship/apply
Returns hardship application form info

### POST /api/hardship/apply
Submit hardship application

### GET /api/admin/hardship
List all hardship applications (admin)

### POST /api/admin/hardship/[id]/approve
Approve and assign credit

### POST /api/admin/hardship/[id]/decline
Decline application

---

## API Endpoints

### GET /api/membership/packages
- List available membership packages

### POST /api/membership/register
- Create registration with member profiles
- Return Stripe/PayPal payment intent

### POST /api/membership/payment/stripe
- Handle Stripe webhook
- Update payment status

### POST /api/membership/payment/paypal
- Handle PayPal webhook
- Update payment status

### GET /api/membership/registration/[id]
- Get registration details

---

## Components

### Frontend
- `JoinPage` - Main registration page
- `MembershipPackages` - Package selection cards
- `MemberForm` - Individual member form
- `PhotoUpload` - Photo upload with preview
- `PaymentForm` - Stripe/PayPal payment
- `OrderSummary` - Cart summary sidebar
- `ConfirmationPage` - Success page

### Admin
- `MembershipDashboard` - Overview stats
- `RegistrationsList` - View all registrations
- `RegistrationDetail` - View single registration
- `MemberProfiles` - Manage member profiles
- `PackagesManager` - CRUD for packages

---

## Payment Integration

### Stripe
- Stripe Elements for card input
- Apple Pay / Google Pay via Stripe
- Webhook for payment confirmation

### PayPal
- PayPal JS SDK
- Smart payment buttons
- Webhook for IPN

---

## Tasks

### Phase 1: Database & Setup
- [x] 1.1 Create AmbassadorPackage model
- [x] 1.2 Create AmbassadorRegistration model
- [x] 1.3 Create AmbassadorProfile model
- [x] 1.4 Create PayItForwardCredit model
- [x] 1.5 Create HardshipApplication model
- [x] 1.6 Run migration
- [x] 1.7 Seed packages (Individual, Senior, Family)
- [x] 1.8 Set up Stripe account/keys
- [x] 1.9 Set up PayPal credentials (admin panel ready - enter via /admin/donations/settings)

### Phase 2: Public Pages
- [x] 2.1 Update homepage with "Join Our Mission" section
- [x] 2.2 Create `/join` page with package selection
- [x] 2.3 Create member form component (multi-person)
- [x] 2.4 Create photo upload component with preview
- [x] 2.5 Create `/join/payment` page
- [x] 2.6 Add Pay It Forward option on payment page
- [x] 2.7 Show public pool count
- [x] 2.8 Create `/join/confirmation` page

### Phase 3: Hardship Application
- [x] 3.1 Create `/join/hardship` page
- [x] 3.2 Create hardship application form
- [x] 3.3 Add link from main join page
- [x] 3.4 Create application confirmation page

### Phase 4: Payment Integration
- [x] 4.1 Integrate Stripe Elements
- [x] 4.2 Add Apple Pay / Google Pay via Stripe
- [ ] 4.3 Integrate PayPal SDK (optional - server-side redirect flow works)
- [x] 4.4 Create payment webhooks
- [x] 4.5 Handle payment success/failure
- [x] 4.6 Create Pay It Forward credits on purchase

### Phase 5: Admin Management
- [x] 5.1 Create Peace Ambassador dashboard (/admin/ambassadors)
- [x] 5.2 Create registrations list view (/admin/ambassadors/registrations)
- [x] 5.3 Create registration detail view (/admin/ambassadors/registrations/[id])
- [x] 5.4 Create package management page (/admin/ambassadors/packages)
- [x] 5.5 Create hardship applications queue (/admin/ambassadors/hardship)
- [x] 5.6 Create hardship review/approval workflow (/admin/ambassadors/hardship/[id])
- [x] 5.7 Create Pay It Forward pool management (/admin/ambassadors/pool)

### Phase 6: Email & Notifications
- [x] 6.1 Send welcome email on registration (via Resend)
- [x] 6.2 Send payment confirmation email
- [x] 6.3 Admin notification for new registrations
- [x] 6.4 Admin notification for hardship applications
- [x] 6.5 Applicant notification on approval/decline

### Phase 7: Package-Based Pay It Forward
- [x] 7.1 Update PayItForwardCredit model to include `packageId`
- [x] 7.2 Update HardshipApplication model to include `requestedPackageId`
- [x] 7.3 Update AmbassadorPackage model to add relation for credits
- [x] 7.4 Run database migration
- [x] 7.5 Update payment page to show package-based Pay It Forward options
- [x] 7.6 Update /api/ambassador/register to accept `payItForwardSelections` with packageId
- [x] 7.7 Update Stripe webhook to create credits with `packageId`
- [x] 7.8 Update hardship application form to allow package selection
- [x] 7.9 Update hardship approval to match credits by package type (with fallback)
- [x] 7.10 Update pool management page to show breakdown by package
- [x] 7.11 Update pool API to return package-specific availability (`byPackage` field)
- [ ] 7.12 Handle family package hardship (create multiple ambassador profiles)

---

## Security Considerations

- Validate photo uploads (file type, size)
- Rate limit registration attempts
- CSRF protection on forms
- Encrypt sensitive payment data
- GDPR compliance for photo storage
- Email verification for members
