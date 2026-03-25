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
When purchasing Peace Ambassador status, users can optionally sponsor someone less fortunate.

### On Payment Screen
```
┌─────────────────────────────────────────────────────────────┐
│  PAY IT FORWARD                                              │
│  ☐ Assist those less fortunate to become a Peace Ambassador │
│                                                              │
│  Your purchase helps, but consider paying it forward:       │
│                                                              │
│  [No thanks]  [+1 Sponsor ($99)]  [+2 Sponsors ($198)]      │
│                                                              │
│  💝 Current Pool: 12 Pay It Forward spots available         │
└─────────────────────────────────────────────────────────────┘
```

### Public Pool Display
- Show on `/join` page: "💝 XX Pay It Forward spots available for hardship applicants"
- Updated in real-time as credits are added/used

---

## Hardship Application Flow

### User Applies
1. On `/join` page, user sees "Can't afford it? Apply under hardship"
2. Clicks link to `/join/hardship`
3. Fills in application form:
   - Personal details (name, email, DOB, country, photo)
   - Hardship reason (textarea)
   - Supporting documentation (optional)
4. Submits application

### Admin Reviews
1. Notification of new hardship application
2. Admin reviews in dashboard:
   - View applicant details
   - Review hardship reason
   - Check documentation
3. Decision: Approve / Decline / Request More Info

### On Approval
1. System checks Pay It Forward pool
2. If credits available:
   - Assigns credit to applicant
   - Creates Peace Ambassador profile
   - Sends welcome email (no payment required)
3. If no credits:
   - Waitlisted until credits available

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
- [x] Create AmbassadorPackage model
- [x] Create AmbassadorRegistration model
- [x] Create AmbassadorProfile model
- [x] Create PayItForwardCredit model
- [x] Create HardshipApplication model
- [x] Run migration
- [x] Seed packages (Individual, Senior, Family)
- [x] Set up Stripe account/keys
- [ ] Set up PayPal credentials

### Phase 2: Public Pages
- [ ] Update homepage with "Join Our Mission" section
- [x] Create `/join` page with package selection
- [x] Create member form component (multi-person)
- [x] Create photo upload component with preview
- [x] Create `/join/payment` page
- [x] Add Pay It Forward option on payment page
- [x] Show public pool count
- [x] Create `/join/confirmation` page

### Phase 3: Hardship Application
- [x] Create `/join/hardship` page
- [x] Create hardship application form
- [x] Add link from main join page
- [x] Create application confirmation page

### Phase 4: Payment Integration
- [x] Integrate Stripe Elements
- [ ] Add Apple Pay / Google Pay via Stripe
- [ ] Integrate PayPal SDK
- [x] Create payment webhooks
- [x] Handle payment success/failure
- [x] Create Pay It Forward credits on purchase

### Phase 5: Admin Management
- [ ] Create Peace Ambassador dashboard
- [ ] Create registrations list view
- [ ] Create registration detail view
- [ ] Create package management CRUD
- [ ] Create hardship applications queue
- [ ] Create hardship review/approval workflow
- [ ] Create Pay It Forward pool management

### Phase 6: Email & Notifications
- [ ] Send welcome email on registration
- [ ] Send payment confirmation
- [ ] Admin notification for new registrations
- [ ] Admin notification for hardship applications
- [ ] Applicant notification on approval/decline

---

## Security Considerations

- Validate photo uploads (file type, size)
- Rate limit registration attempts
- CSRF protection on forms
- Encrypt sensitive payment data
- GDPR compliance for photo storage
- Email verification for members
