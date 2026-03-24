# Payment Integration (Stripe) & UX Settings Specification

## Overview

Stripe payment integration with all configuration managed through the UX Settings admin panel. This allows administrators to configure payment settings, view transactions, and manage membership plans without code changes.

---

## Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      PAYMENT FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  USER                  STRIPE                 DATABASE           │
│  ────                  ──────                 ────────           │
│                                                                  │
│  Select Plan ──────► Checkout Session ──────► Pending Payment   │
│  Enter Details       Payment Page              │                 │
│  Complete Payment           │                  │                 │
│         │                    ▼                  ▼                 │
│         │             Webhook ──────────► Payment Record        │
│         │                    │                  │                │
│         └────────────────────┴──────────────────┘                │
│                    Confirmation Page                              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// PAYMENT SETTINGS (UX Settings)
// ============================================
model PaymentSetting {
  id          String   @id @default(cuid())
  key         String   @unique
  value       Json
  type        String
  category    String   @default("payment")
  label       String
  description String?
  isPublic    Boolean  @default(false)
  updatedAt   DateTime @updatedAt
  updatedBy   String?

  @@map("payment_settings")
}

// ============================================
// MEMBERSHIP PLANS
// ============================================
model MembershipPlan {
  id              String   @id @default(cuid())
  name            String// "Basic", "Premium", "Lifetime"
  slug            String   @unique
  description     String?  @db.Text

  // Pricing
  price           Decimal  @db.Decimal(10, 2)
  currency        String   @default("USD")
  interval        PaymentInterval// ONE_TIME, MONTHLY, YEARLY
  stripeProductId String?
  stripePriceId   String?

  // Features
  features        Json// Array of feature strings
  accessLevel     String// Permission level granted

  // Limits
  documentAccess  String   @default("PUBLIC")// PUBLIC, REGISTERED, MEMBER
  maxDownloads    Int?

  // Display
  isPopular       Boolean  @default(false)
  sortOrder       Int      @default(0)
  isActive        Boolean  @default(true)

  // Relations
  subscriptions   Subscription[]

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@map("membership_plans")
}

// ============================================
// SUBSCRIPTIONS
// ============================================
model Subscription {
  id                String   @id @default(cuid())
  userId            String
  planId            String
  plan              MembershipPlan @relation(fields: [planId], references: [id])

  // Stripe
  stripeSubscriptionId String?
  stripeCustomerId     String?
  stripeStatus         StripeStatus @default(PENDING)

  // Dates
  currentPeriodStart  DateTime?
  currentPeriodEnd    DateTime?
  cancelAtPeriodEnd   Boolean  @default(false)
  canceledAt          DateTime?

  // Status
  status            SubscriptionStatus @default(ACTIVE)

  // Relations
  payments          Payment[]

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@index([userId])
  @@map("subscriptions")
}

// ============================================
// PAYMENTS
// ============================================
model Payment {
  id                String   @id @default(cuid())
  subscriptionId    String?
  subscription      Subscription? @relation(fields: [subscriptionId], references: [id])
  userId            String

  // Amount
  amount            Decimal  @db.Decimal(10, 2)
  currency          String   @default("USD")

  // Stripe
  stripePaymentIntentId String?
  stripeChargeId        String?
  stripeReceiptUrl      String?

  // Status
  status            PaymentStatus @default(PENDING)
  failureReason     String?

  // Metadata
  description       String?
  metadata          Json?

  // Refund
  refundedAt       DateTime?
  refundAmount     Decimal?  @db.Decimal(10, 2)

  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@index([userId])
  @@index([status])
  @@map("payments")
}

// ============================================
// ENUMS
// ============================================
enum PaymentInterval {
  ONE_TIME
  MONTHLY
  YEARLY
  LIFETIME
}

enum StripeStatus {
  PENDING
  ACTIVE
  PAST_DUE
  CANCELLED
  UNPAID
}

enum SubscriptionStatus {
  ACTIVE
  PAST_DUE
  CANCELLED
  EXPIRED
  PAUSED
}

enum PaymentStatus {
  PENDING
  SUCCEEDED
  FAILED
  REFUNDED
  PARTIALLY_REFUNDED
}
```

---

## UX Settings Configuration

### Payment Settings Structure

```typescript
// Default payment settings stored in database

const paymentSettings = {
  // Stripe Keys
  stripe_publishable_key: {
    value: "pk_test_...",
    type: "string",
    label: "Stripe Publishable Key",
    isPublic: true
  },
  stripe_secret_key: {
    value: "sk_test_...",
    type: "encrypted",
    label: "Stripe Secret Key",
    isPublic: false
  },
  stripe_webhook_secret: {
    value: "whsec_...",
    type: "encrypted",
    label: "Stripe Webhook Secret",
    isPublic: false
  },

  // Company Info
  company_name: {
    value: "New World Alliances",
    type: "string",
    label: "Company Name",
    isPublic: true
  },
  company_address: {
    value: "123 Alliance Way, Global City",
    type: "string",
    label: "Company Address",
    isPublic: true
  },

  // Currency
  default_currency: {
    value: "USD",
    type: "string",
    label: "Default Currency",
    isPublic: true
  },
  supported_currencies: {
    value: ["USD", "EUR", "GBP", "AUD"],
    type: "json",
    label: "Supported Currencies",
    isPublic: true
  },

  // Tax
  tax_enabled: {
    value: false,
    type: "boolean",
    label: "Enable Tax Collection",
    isPublic: false
  },
  tax_rate: {
    value: 0,
    type: "number",
    label: "Tax Rate (%)",
    isPublic: false
  },

  // Email
  receipt_email_enabled: {
    value: true,
    type: "boolean",
    label: "Send Receipt Emails",
    isPublic: false
  },

  // Testing
  test_mode: {
    value: true,
    type: "boolean",
    label: "Test Mode",
    isPublic: false
  }
}
```

---

## Membership Plans

### Default Plans

| Plan | Price | Interval | Features |
|------|-------|----------|----------|
| **Free** | $0 | - | View public documents, Newsletter signup |
| **Basic** | $9.99 | Monthly | View registered documents, Community access |
| **Premium** | $99 | Yearly | All documents, Priority support, Exclusive content |
| **Lifetime** | $499 | One-time | All features forever, Founding member badge |

### Plan Configuration

```json
{
  "name": "Premium",
  "slug": "premium",
  "price": 99.00,
  "currency": "USD",
  "interval": "YEARLY",
  "features": [
    "Access to all documents",
    "Priority email support",
    "Exclusive video content",
    "Community forum access",
    "Early access to new resources"
  ],
  "accessLevel": "MEMBER",
  "documentAccess": "MEMBER",
  "isPopular": true,
  "sortOrder": 2
}
```

---

## Admin Interface

### Payment Settings Page

```
┌─────────────────────────────────────────────────────────────────┐
│  UX SETTINGS > PAYMENT                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ STRIPE CONFIGURATION                                        ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  Test Mode: [🟢 ON]  [🔴 OFF]                               ││
│  │                                                              ││
│  │  Publishable Key *                                          ││
│  │  ┌──────────────────────────────────────────────────────┐   ││
│  │  │ pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX              │   ││
│  │  └──────────────────────────────────────────────────────┘   ││
│  │                                                              ││
│  │  Secret Key *                                               ││
│  │  ┌──────────────────────────────────────────────────────┐   ││
│  │  │ •••••••••••••••••••••••••••••••••••••••••• [Show]     │   ││
│  │  └──────────────────────────────────────────────────────┘   ││
│  │                                                              ││
│  │  Webhook Secret *                                           ││
│  │  ┌──────────────────────────────────────────────────────┐   ││
│  │  │ whsec_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX                │   ││
│  │  └──────────────────────────────────────────────────────┘   ││
│  │                                                              ││
│  │  [Test Connection]                                          ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ GENERAL SETTINGS                                            ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  Default Currency                                           ││
│  │  ┌──────────────────────────────────────────────────────┐   ││
│  │  │ USD ($▼)                                              │   ││
│  │  └──────────────────────────────────────────────────────┘   ││
│  │                                                              ││
│  │  Send Receipt Emails: [✓]                                   ││
│  │                                                              ││
│  │  Enable Tax Collection: [ ]                                 ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  [Save Settings]                                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Membership Plans Page

```
┌─────────────────────────────────────────────────────────────────┐
│  MEMBERSHIP PLANS                               [+ Add Plan]     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────┬────────┬──────────┬─────────┬────────┬──────────┐  │
│  │ Plan    │ Price  │ Interval │ Members │ Status │ Actions  │  │
│  ├─────────┼────────┼──────────┼─────────┼────────┼──────────┤  │
│  │ Free    │ $0     │ -        │ 124     │ Active │ ⋮        │  │
│  │ Basic   │ $9.99  │ Monthly  │ 45      │ Active │ ⋮        │  │
│  │ Premium │ $99    │ Yearly⭐│ 23      │ Active │ ⋮        │  │
│  │ Lifetime│ $499   │ One-time │ 8       │ Active │ ⋮        │  │
│  └─────────┴────────┴──────────┴─────────┴────────┴──────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Plan Editor

```
┌─────────────────────────────────────────────────────────────────┐
│  EDIT PLAN: Premium                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Plan Name *                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Premium                                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Description                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Full access to all resources and community features       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  PRICING                                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Price *                Currency          Interval *            │
│  ┌─────────────┐        ┌───────────┐     ┌──────────────┐      │
│  │ 99.00       │        │ USD ($▼) │     │ Yearly▼     │      │
│  └─────────────┘        └───────────┘     └──────────────┘      │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  FEATURES                                                        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [+ Add Feature]                                                 │
│                                                                  │
│  • Access to all documents                            [Remove]   │
│  • Priority email support                             [Remove]   │
│  • Exclusive video content                            [Remove]   │
│  • Community forum access                             [Remove]   │
│  • Early access to new resources                      [Remove]   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  ACCESS LEVEL                                                    │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Document Access: [Member Only ▼]                               │
│  Max Downloads: [Unlimited ▼]                                   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DISPLAY OPTIONS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [✓] Mark as Popular (highlighted on pricing page)              │
│  Sort Order: [2]                                                │
│                                                                  │
│  [Cancel]                              [Save Plan]               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Transactions Page

```
┌─────────────────────────────────────────────────────────────────┐
│  TRANSACTIONS                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Revenue: $12,450    │ This Month: $2,340    │ Pending: $0      │
│                                                                  │
│  Filters: [All Status ▼] [All Plans ▼] [Date Range]  [Search]  │
│                                                                  │
│  ┌──────────┬─────────────┬─────────┬────────┬─────────┬──────┐│
│  │ Date     │ Customer    │ Plan    │ Amount │ Status  │ Acts ││
│  ├──────────┼─────────────┼─────────┼────────┼─────────┼──────┤│
│  │ Mar 24   │ John Doe    │ Premium │ $99.00 │ Paid    │ ⋮    ││
│  │ Mar 23   │ Sarah Smith │ Basic   │ $9.99  │ Paid    │ ⋮    ││
│  │ Mar 22   │ Mike Brown  │ Lifetime│ $499.00│ Refunded│ ⋮    ││
│  │ Mar 21   │ Jane Wilson │ Premium │ $99.00 │ Paid    │ ⋮    ││
│  └──────────┴─────────────┴─────────┴────────┴─────────┴──────┘│
│                                                                  │
│  Showing 1-25 of 156 transactions                              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Frontend Components

### Pricing Page

```
┌─────────────────────────────────────────────────────────────────┐
│  CHOOSE YOUR PLAN                                                │
│  Join the New World Alliances community                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────┐│
│  │ FREE         │ │ BASIC        │ │ PREMIUM⭐   │ │ LIFETIME ││
│  │              │ │              │ │              │ │          ││
│  │ $0           │ │ $9.99       │ │ $99          │ │ $499     ││
│  │ Forever      │ │ /month       │ │ /year        │ │ once     ││
│  │              │ │              │ │              │ │          ││
│  │ ✓ Public docs│ │ ✓ All docs   │ │ ✓ All docs   │ │ ✓ All    ││
│  │ ✓ Newsletter │ │ ✓ Community  │ │ ✓ Priority   │ │ ✓ Forever││
│  │ ✗ Members    │ │ ✓ Newsletter │ │ ✓ Exclusive  │ │ ✓ Badge  ││
│  │ ✗ Support    │ │ ✗ Priority   │ │ ✓ Community  │ │ ✓ VIP    ││
│  │              │ │              │ │              │ │          ││
│  │ [Get Started]│ │ [Subscribe] │ │ [Subscribe] │ │ [Buy Now]││
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Checkout Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  CHECKOUT                                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ORDER SUMMARY                      PAYMENT DETAILS             │
│  ─────────────                      ───────────────             │
│                                                                  │
│  Premium Plan                      Card Number                   │
│  $99.00/year                       ┌─────────────────────────┐  │
│                                    │ 4242 4242 4242 4242     │  │
│  ────────────                      └─────────────────────────┘  │
│                                    Expiry        CVC            │
│  Subtotal      $99.00              ┌───────┐    ┌─────┐        │
│  Tax (0%)      $0.00               │ 12/25 │    │ 123 │        │
│  ────────────                      └───────┘    └─────┘        │
│  Total         $99.00                                           │
│                                    Cardholder Name              │
│                                    ┌─────────────────────────┐  │
│  BILLED TO:                        │ John Doe                 │  │
│  John Doe                          └─────────────────────────┘  │
│  john@example.com                                               │
│                                    Country                      │
│                                    ┌─────────────────────────┐  │
│                                    │ United States▼         │  │
│                                    └─────────────────────────┘  │
│                                                                  │
│                                    [🔒 Pay $99.00]              │
│                                                                  │
│                                    Powered by Stripe             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Stripe Service

### Core Service

```typescript
// src/lib/services/stripe-service.ts

import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

const getStripeConfig = async () => {
  const settings = await prisma.paymentSetting.findMany({
    where: { category: 'payment' }
  })

  const getConfig = (key: string) =>
    settings.find(s => s.key === key)?.value

  return {
    secretKey: getConfig('stripe_secret_key'),
    publishableKey: getConfig('stripe_publishable_key'),
    webhookSecret: getConfig('stripe_webhook_secret'),
    testMode: getConfig('test_mode')
  }
}

export class StripeService {
  private static async getStripe(): Promise<Stripe> {
    const config = await getStripeConfig()
    return new Stripe(config.secretKey, {
      apiVersion: '2024-11-20.acacia'
    })
  }

  static async createCheckoutSession(
    userId: string,
    planId: string
  ): Promise<string> {
    const stripe = await this.getStripe()
    const plan = await prisma.membershipPlan.findUnique({
      where: { id: planId }
    })
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    // Create or get Stripe customer
    let customerId = user.stripeCustomerId
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId }
      })
      customerId = customer.id
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId }
      })
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: plan.interval === 'ONE_TIME' ? 'payment' : 'subscription',
      line_items: [{
        price: plan.stripePriceId,
        quantity: 1
      }],
      success_url: `${process.env.NEXTAUTH_URL}/membership/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/membership/cancel`,
      metadata: {
        userId,
        planId
      }
    })

    return session.url
  }

  static async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutComplete(event.data.object)
        break
      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object)
        break
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object)
        break
    }
  }

  private static async handleCheckoutComplete(session: any) {
    const { userId, planId } = session.metadata
    const plan = await prisma.membershipPlan.findUnique({
      where: { id: planId }
    })

    // Create subscription record
    await prisma.subscription.create({
      data: {
        userId,
        planId,
        stripeSubscriptionId: session.subscription,
        stripeCustomerId: session.customer,
        stripeStatus: 'ACTIVE',
        status: 'ACTIVE',
        currentPeriodStart: new Date(),
        currentPeriodEnd: this.calculatePeriodEnd(plan.interval)
      }
    })

    // Update user membership
    await prisma.user.update({
      where: { id: userId },
      data: {
        membershipType: plan.accessLevel as any,
        membershipExpires: this.calculatePeriodEnd(plan.interval)
      }
    })
  }
}
```

---

## API Endpoints

```
GET    /api/payments/plans                   → List all active plans
GET    /api/payments/plans/[slug]            → Get plan details

POST   /api/payments/checkout                → Create checkout session
GET    /api/payments/checkout/success        → Handle success redirect

POST   /api/webhooks/stripe                  → Stripe webhook handler

GET    /api/payments/subscription            → Get user's subscription
POST   /api/payments/subscription/cancel     → Cancel subscription

GET    /api/admin/payments/transactions      → List all transactions (admin)
GET    /api/admin/payments/settings          → Get payment settings (admin)
PUT    /api/admin/payments/settings          → Update settings (admin)
```

---

## Tasks

### Phase 1: Database
- [ ] Create Prisma schema for payment models
- [ ] Run migration
- [ ] Create default membership plans
- [ ] Set up payment settings in UX

### Phase 2: Stripe Integration
- [ ] Create StripeService
- [ ] Implement checkout session creation
- [ ] Set up webhook handler
- [ ] Handle subscription lifecycle

### Phase 3: Admin Interface
- [ ] Create payment settings page
- [ ] Create plan management
- [ ] Create transactions viewer
- [ ] Add refund functionality

### Phase 4: Frontend
- [ ] Create pricing page
- [ ] Implement checkout flow
- [ ] Create success/cancel pages
- [ ] Add subscription management

---

## Related Specs

- Authentication & RBAC
- Contact Form & UX Settings
