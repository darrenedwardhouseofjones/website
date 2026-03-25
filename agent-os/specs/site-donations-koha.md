# Site Donations (Koha) Specification

## Overview

A site-wide donation system allowing visitors to support New World Alliances through voluntary contributions (koha - gift/donation). Features a prominent donate button on the main page with various donation options and tracking.

---

## Concept: Koha

**Koha** is a Māori concept meaning gift, donation, or contribution. It represents the spirit of giving without obligation - visitors can choose to support the platform's mission voluntarily.

---

## Architecture

### Donation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    DONATION FLOW                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  VISITOR                    NWA                    STRIPE        │
│  ───────                    ───                    ──────        │
│                                                                  │
│  Click Donate Button ────► Donation Modal                         │
│  Select Amount            ────► Create Payment Intent              │
│  Enter Details                  │                                  │
│  Complete Payment ◄────────────┘│
│         │                       │                                  │
│         │                  Webhook ◄─────────────────────────────┤
│         │                       │                                  │
│         ▼                       ▼                                  │
│  Confirmation Page        Save Donation Record                    │
│  Receipt Email            Update Stats                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// SITE DONATIONS (Koha)
// ============================================
model SiteDonation {
  id              String   @id @default(cuid())

  // Amount
  amount          Decimal  @db.Decimal(15, 2)
  currency        String   @default("USD")

  // Donation Type
  donationType    DonationType @default(ONE_TIME)

  // Stripe
  stripePaymentIntentId String? @unique
  stripeChargeId        String?
  stripeCustomerId      String?

  // Donor Info
  userId          String?  // If logged in
  email           String
  name            String?
  isAnonymous     Boolean  @default(false)

  // Optional Info
  country         String?
  message         String?  @db.Text
  dedication      String?  @db.Text// In honor/memory of

  // Campaign/Source
  campaign        String?  // e.g., "homepage", "appeal-2024"
  source          String?  // e.g., "header-button", "footer"

  // Status
  status          DonationStatus @default(PENDING)

  // Recurring (if subscription)
  stripeSubscriptionId String?
  subscriptionStatus   SubscriptionStatus?

  // Timestamps
  createdAt       DateTime @default(now())
  processedAt     DateTime?
  refundedAt      DateTime?

  @@index([email])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("site_donations")
}

// ============================================
// DONATION CAMPAIGNS
// ============================================
model DonationCampaign {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?  @db.Text

  // Goal
  goalAmount      Decimal? @db.Decimal(15, 2)
  currency        String   @default("USD")
  startDate       DateTime?
  endDate         DateTime?

  // Display
  isActive        Boolean  @default(true)
  showProgress    Boolean  @default(true)
  featuredImage   String?

  // Stats
  totalRaised     Decimal  @default(0) @db.Decimal(15, 2)
  donorCount      Int      @default(0)

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@map("donation_campaigns")
}

// ============================================
// ENUMS
// ============================================
enum DonationType {
  ONE_TIME        // Single donation
  MONTHLY         // Monthly recurring
  YEARLY          // Yearly recurring
}

enum DonationStatus {
  PENDING         // Created, awaiting payment
  PROCESSING      // Payment in progress
  SUCCEEDED       // Payment successful
  FAILED          // Payment failed
  CANCELLED       // Cancelled by user
  REFUNDED        // Fully refunded
  PARTIALLY_REFUNDED // Partially refunded
}

enum SubscriptionStatus {
  ACTIVE          // Active subscription
  PAST_DUE        // Payment failed
  CANCELLED       // Cancelled
  EXPIRED         // Ended
}
```

---

## Frontend Display

### Header Donate Button

```
┌─────────────────────────────────────────────────────────────────┐
│  LOGO     Home   About   Resources   News   Contact  [❤️ Donate] │
└─────────────────────────────────────────────────────────────────┘
```

### Donation Modal

```
┌─────────────────────────────────────────────────────────────────┐
│  SUPPORT NEW WORLD ALLIANCES                                ✕│
│  ─────────────────────────────────────────────────────────── │
│  │                                                              │
│  │  Your koha (gift) helps us continue our mission of          │
│  │  sovereignty, diplomacy, and global cooperation.│
│  │                                                              │
│  │  ─────────────────────────────────────────────────────────  │
│  │  SELECT AMOUNT                                               │
│  │  ─────────────────────────────────────────────────────────  │
│  │                                                              │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │  │$10      │ │$25      │ │$50      │ │$100     │           │
│  │  │         │ │(Most    │ │         │ │         │           │
│  │  │         │ │chosen)  │ │         │ │         │           │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
│  │                                                              │
│  │  Custom Amount: $ [______]                                  │
│  │                                                              │
│  │  ─────────────────────────────────────────────────────────  │
│  │  FREQUENCY                                                   │
│  │  ─────────────────────────────────────────────────────────  │
│  │                                                              │
│  │  ● One-time    ○ Monthly    ○ Yearly                        │
│  │                                                              │
│  │  ─────────────────────────────────────────────────────────  │
│  │  YOUR DETAILS                                                │
│  │  ─────────────────────────────────────────────────────────  │
│  │                                                              │
│  │  Name                                                        │
│  │  ┌──────────────────────────────────────────────────────────┐│
│  │  │                                                          ││
│  │  └──────────────────────────────────────────────────────────┘│
│  │                                                              │
│  │  Email *                                                     │
│  │  ┌──────────────────────────────────────────────────────────┐│
│  │  │                                                          ││
│  │  └──────────────────────────────────────────────────────────┘│
│  │                                                              │
│  │  [ ] Make this donation anonymous                           │
│  │  [ ] Dedicate this donation (in honor/memory)               │
│  │  [ ] Add a message of support                               │
│  │                                                              │
│  │  ─────────────────────────────────────────────────────────  │
│  │  💳 CARD DETAILS                                            │
│  │  ─────────────────────────────────────────────────────────  │
│  │                                                              │
│  │  Card Number                                                 │
│  │  ┌──────────────────────────────────────────────────────────┐│
│  │  │ 4242 4242 4242 4242                                      ││
│  │  └──────────────────────────────────────────────────────────┘│
│  │                                                              │
│  │  Expiry          CVC                                         │
│  │  ┌──────────┐    ┌──────────┐                                │
│  │  │ MM / YY  │    │ 123      │                                │
│  │  └──────────┘    └──────────┘                                │
│  │                                                              │
│  │  ┌──────────────────────────────────────────────────────────┐│
│  │  │ [Complete Donation - $25.00]                              ││
│  │  └──────────────────────────────────────────────────────────┘│
│  │                                                              │
│  │  🔒 Secure payment powered by Stripe                         │
│  │                                                              │
└─────────────────────────────────────────────────────────────────┘
```

### Homepage Donation Section

```
┌─────────────────────────────────────────────────────────────────┐
│  SUPPORT OUR MISSION                                             │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Your koha helps us continue building a world where humanity's  │
│  agency is protected and sovereignty is respected.│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ THIS MONTH'S GOAL                                            ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │  $15,450 raised of $50,000 goal                             ││
│  │  [███████████████░░░░░░░░░░░░░░░░░░░] 31%                   ││
│  │                                                              ││
│  │  from 234 supporters                                        ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐               │
│  │ $10     │ │ $25     │ │ $50     │ │ $100    │               │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘               │
│                                                                  │
│  [Donate Now]                                                    │
│                                                                  │
│  💚 One-time or monthly donations accepted                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Thank You Page

```
┌─────────────────────────────────────────────────────────────────┐
│  ❤️ THANK YOU!                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Your gift of $25.00 makes a real difference.                   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DONATION SUMMARY                                                │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Amount:           $25.00 USD                                   │
│  Type:             One-time                                      │
│  Reference:        DON-NWA-XXXX-XXXX                             │
│  Date:             March 24, 2024                                │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  WHAT YOUR KOHA SUPPORTS                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ✅ Document resources for communities                           │
│  ✅ Diplomatic frameworks development                            │
│  ✅ Platform maintenance and hosting                             │
│  ✅ Community outreach programs                                  │
│                                                                  │
│  A receipt has been sent to your email.                          │
│                                                                  │
│  [Download Receipt]  [Share on Social]  [Return Home]            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Admin Interface

### Donations Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  DONATIONS                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ OVERVIEW                                           [Last 30d▼]││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  💰 $45,230        📊 $50,000       👥 234       🔄 45       ││
│  │  Total Raised      Monthly Goal    Donors       Recurring   ││
│  │  ↑ 15%            90% of goal     ↑ 12%        subscribers ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ DONATION TREND (Last 12 Months)                              ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │     [Line chart showing donation trends]                    ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ RECENT DONATIONS                                     [Export]││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │  ┌──────────┬──────────┬────────┬──────────┬────────┬────┐││
│  │  │ Date     │ Donor    │ Amount │ Type     │ Status │⋮││
│  │  ├──────────┼──────────┼────────┼──────────┼────────┼────┤││
│  │  │ Mar 24   │ John D.  │ $25.00 │ One-time │ Success│⋮││
│  │  │ Mar 24   │ Sarah S. │ $50.00 │ One-time │ Success│⋮││
│  │  │ Mar 23   │ Mike B.  │ $10.00 │ Monthly  │ Success│⋮││
│  │  │ Mar 23   │ Jane W.  │ $100.00│ One-time │ Success│⋮││
│  │  └──────────┴──────────┴────────┴──────────┴────────┴────┘││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Donation Settings

```
┌─────────────────────────────────────────────────────────────────┐
│  DONATION SETTINGS                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  GENERAL                                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Accept Donations: [✓] Enabled                                   │
│  Donation Button Text: [Donate]                                  │
│  Header Button Color: [#3B82F6]                                 │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  SUGGESTED AMOUNTS                                               │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  One-time: [$10] [$25] [$50] [$100]                             │
│  Monthly: [$5] [$10] [$25] [$50]                                │
│                                                                  │
│  Default Selected: [$25]                                        │
│  Allow Custom Amount: [✓]                                       │
│  Minimum Amount: [$1]                                           │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  GOAL SETTINGS                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Show Goal Progress: [✓]                                        │
│  Monthly Goal: [$50,000]                                        │
│  Reset Goal: [Monthly ▼]                                        │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  MESSAGES                                                        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Modal Header:                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Your koha (gift) helps us continue our mission...        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Thank You Message:                                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Your gift makes a real difference in supporting...       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  STRIPE CONFIGURATION                                            │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Test Mode: [🟢 ON]                                             │
│  Publishable Key: [pk_test_...]                                 │
│  Secret Key: [••••••••••••••] [Show]                            │
│                                                                  │
│  [Test Connection]                                               │
│                                                                  │
│  [Save Settings]                                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Email Templates

### Donation Receipt

```html
Subject: Thank you for your koha to New World Alliances

Dear [Name],

Thank you for your generous gift of $25.00 to New World Alliances.

Your koha helps us continue our mission of protecting humanity's agency and supporting sovereignty, diplomacy, and global cooperation.

DONATION RECEIPT
─────────────────────────────────
Amount: $25.00 USD
Type: One-time
Reference: DON-NWA-XXXX-XXXX
Date: March 24, 2024
Status: Complete

This receipt is for your records. Please keep it for tax purposes if applicable.

With gratitude,
The NWA Team

New World Alliances
https://newworldalliances.com
```

### Monthly Donation Confirmation

```html
Subject: Welcome to our monthly supporter community!

Dear [Name],

Thank you for becoming a monthly supporter with your gift of $10.00/month!

Your ongoing koha provides reliable support that helps us plan and grow our mission.

MONTHLY DONATION DETAILS
─────────────────────────────────
Amount: $10.00 USD/month
Next charge: April 24, 2024
Reference: DON-NWA-XXXX-XXXX

You can manage or cancel your monthly donation at any time by visiting:
https://newworldalliances.com/account/donations

With gratitude,
The NWA Team
```

---

## API Endpoints

```
# Public
POST   /api/donations/create-intent       → Create payment intent
POST   /api/donations/confirm             → Confirm donation
GET    /api/donations/stats               → Get public donation stats

# Webhooks
POST   /api/webhooks/stripe               → Handle Stripe webhooks

# User (authenticated)
GET    /api/user/donations                → List user's donations
POST   /api/user/donations/cancel         → Cancel recurring donation

# Admin
GET    /api/admin/donations               → List all donations
GET    /api/admin/donations/[id]          → Get donation details
GET    /api/admin/donations/stats         → Detailed statistics
GET    /api/admin/donations/export        → Export donations CSV
PUT    /api/admin/donations/[id]/refund   → Refund donation

GET    /api/admin/donations/settings      → Get donation settings
PUT    /api/admin/donations/settings      → Update settings

GET    /api/admin/donations/campaigns     → List campaigns
POST   /api/admin/donations/campaigns     → Create campaign
PUT    /api/admin/donations/campaigns/[id]→ Update campaign
```

---

## Tasks

### Phase 1: Database
- [x] Create SiteDonation model
- [x] Create DonationCampaign model
- [x] Create PaymentSettings model
- [x] Run migration (db push)

### Phase 2: Payment Integration
- [x] Set up Stripe payment intents
- [x] Set up PayPal integration
- [x] Set up Bank Transfer support
- [x] Create webhook handler (Stripe)
- [x] Implement recurring donations (Stripe)

### Phase 3: Frontend
- [x] Create donate button in header
- [x] Build donation modal
- [x] Create thank you page
- [x] Create donate page

### Phase 4: Admin Interface
- [x] Create donations dashboard
- [x] Build donation settings page
- [x] Add donation management (list/view)
- [x] Add admin sidebar donations menu

### Phase 5: Email & Polish
- [ ] Set up receipt emails
- [ ] Add receipt download
- [x] Mobile responsive
- [ ] Testing

---

## Related Specs

- Payment Integration (Stripe)
- Authentication & RBAC
- UX Settings & Analytics
