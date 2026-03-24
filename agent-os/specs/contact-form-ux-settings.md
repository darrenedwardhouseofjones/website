# Contact Form & UX Settings Specification

## Overview

A flexible contact form system with configurable sections managed through the UX Settings admin panel. This allows administrators to create, edit, and organize contact sections without code changes.

---

## Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      CONTACT FORM FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ADMIN                        DATABASE              FRONTEND     │
│  ─────                        ────────              ────────     │
│                                                                  │
│  Create Section ───────────► ContactSection ──────► Render Page │
│  Add Fields                  ContactField          Dynamic Form  │
│  Configure Settings          ContactSubmission     Validation    │
│                                                                  │
│  USER SUBMITS:                                                  │
│  Fill Form ───────────────► Validation ──────────► Save & Email │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// UX SETTINGS (Global)
// ============================================
model UxSetting {
  id          String   @id @default(cuid())
  key         String   @unique// e.g., "site_name", "contact_email"
  value       Json// Flexible value storage
  type        String// "string", "json", "boolean", "number"
  category    String// "general", "contact", "payment", etc.
  label       String// Human-readable label
  description String?
  isPublic    Boolean  @default(false)// Expose to frontend?
  updatedAt   DateTime @updatedAt
  updatedBy   String?

  @@map("ux_settings")
}

// ============================================
// CONTACT SECTIONS
// ============================================
model ContactSection {
  id          String   @id @default(cuid())
  name        String// Display name
  slug        String   @unique// URL identifier
  title       String?// Section heading
  subtitle    String?// Section subheading
  description String?   @db.Text

  // Layout
  layout      ContactLayout @default(FULL_WIDTH)
  background  String?// Background color/image

  // Contact Info
  email       String?// Destination email
  phone       String?
  address     String?

  // Settings
  isActive    Boolean  @default(true)
  showMap     Boolean  @default(false)
  mapCoordinates String?// "lat,lng"
  successMessage String?

  // Ordering
  sortOrder   Int      @default(0)

  // Relations
  fields      ContactField[]
  submissions ContactSubmission[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("contact_sections")
}

// ============================================
// CONTACT FORM FIELDS
// ============================================
model ContactField {
  id            String   @id @default(cuid())
  sectionId     String
  section       ContactSection @relation(fields: [sectionId], references: [id], onDelete: Cascade)

  // Field Definition
  name          String// Field name/identifier
  label         String// User-visible label
  type          FieldType @default(TEXT)
  placeholder   String?
  helpText      String?

  // Validation
  required      Boolean  @default(false)
  validation    Json?// Validation rules

  // Options (for select, radio, checkbox)
  options       Json?// [{ label: "Option 1", value: "opt1" }]

  // Layout
  width         FieldWidth @default(FULL)
  sortOrder     Int      @default(0)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@map("contact_fields")
}

// ============================================
// CONTACT SUBMISSIONS
// ============================================
model ContactSubmission {
  id          String   @id @default(cuid())
  sectionId   String
  section     ContactSection @relation(fields: [sectionId], references: [id])

  // Submission Data
  data        Json// All form field values

  // Meta
  ipAddress   String?
  userAgent   String?
  referrer    String?

  // Status
  status      SubmissionStatus @default(NEW)
  notes       String?  @db.Text// Admin notes
  repliedAt   DateTime?
  repliedBy   String?

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([sectionId])
  @@index([status])
  @@map("contact_submissions")
}

// ============================================
// ENUMS
// ============================================
enum ContactLayout {
  FULL_WIDTH      // Single column
  TWO_COLUMN      // Form + info side by side
  WITH_MAP        // Form with map beside
  SPLIT// Text left, form right
}

enum FieldType {
  TEXT
  EMAIL
  PHONE
  TEXTAREA
  SELECT
  RADIO
  CHECKBOX
  DATE
  NUMBER
  FILE
}

enum FieldWidth {
  HALF// 50%
  THIRD// 33%
  TWO_THIRDS// 66%
  FULL// 100%
}

enum SubmissionStatus {
  NEW
  READ
  REPLIED
  SPAM
  ARCHIVED
}
```

---

## Default Contact Sections

### Section 1: General Contact

```json
{
  "name": "General Contact",
  "slug": "general",
  "title": "Get in Touch",
  "subtitle": "We'd love to hear from you",
  "layout": "TWO_COLUMN",
  "email": "contact@newworldalliances.com",
  "fields": [
    { "name": "name", "label": "Full Name", "type": "TEXT", "required": true },
    { "name": "email", "label": "Email Address", "type": "EMAIL", "required": true },
    { "name": "phone", "label": "Phone Number", "type": "PHONE", "required": false },
    { "name": "subject", "label": "Subject", "type": "SELECT", "options": [
      { "label": "General Inquiry", "value": "general" },
      { "label": "Partnership", "value": "partnership" },
      { "label": "Media", "value": "media" },
      { "label": "Other", "value": "other" }
    ]},
    { "name": "message", "label": "Message", "type": "TEXTAREA", "required": true }
  ]
}
```

### Section 2: Register Interest

```json
{
  "name": "Register Interest",
  "slug": "register-interest",
  "title": "Join the Alliance",
  "subtitle": "Express your interest in New World Alliances",
  "layout": "FULL_WIDTH",
  "fields": [
    { "name": "name", "label": "Full Name", "type": "TEXT", "required": true },
    { "name": "email", "label": "Email Address", "type": "EMAIL", "required": true },
    { "name": "country", "label": "Country", "type": "SELECT", "required": true },
    { "name": "interest", "label": "Area of Interest", "type": "CHECKBOX", "options": [
      { "label": "Sovereignty", "value": "sovereignty" },
      { "label": "Diplomacy", "value": "diplomacy" },
      { "label": "Global Cooperation", "value": "cooperation" },
      { "label": "Farming/Ordinance", "value": "farming" }
    ]},
    { "name": "message", "label": "Tell us more", "type": "TEXTAREA", "required": false }
  ]
}
```

---

## Frontend Display

### Contact Page Layouts

#### Two-Column Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  GET IN TOUCH                                                    │
│  We'd love to hear from you                                      │
├─────────────────────────────────────────────────────────────────┤
│                                  │                               │
│  CONTACT INFO                    │  CONTACT FORM                 │
│  ────────────                    │  ────────────                 │
│                                  │                               │
│  📧 contact@nwa.com              │  Full Name *                  │
│  📞 +1 (555) 123-4567            │  ┌─────────────────────────┐  │
│  📍 123 Alliance Way             │  │                         │  │
│     Global City, GC 00000        │  └─────────────────────────┘  │
│                                  │                               │
│  FOLLOW US                       │  Email Address *              │
│  ─────────                       │  ┌─────────────────────────┐  │
│  [Twitter] [LinkedIn] [YouTube]  │  │                         │  │
│                                  │  └─────────────────────────┘  │
│                                  │                               │
│                                  │  Subject *                    │
│                                  │  ┌─────────────────────────┐  │
│                                  │  │ General Inquiry▼       │  │
│                                  │  └─────────────────────────┘  │
│                                  │                               │
│                                  │  Message *                    │
│                                  │  ┌─────────────────────────┐  │
│                                  │  │                         │  │
│                                  │  │                         │  │
│                                  │  └─────────────────────────┘  │
│                                  │                               │
│                                  │  [Send Message]               │
│                                  │                               │
└──────────────────────────────────┴───────────────────────────────┘
```

#### With Map Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  VISIT US                                                        │
├─────────────────────────────────────────────────────────────────┤
│                                  │                               │
│  CONTACT FORM                    │  MAP                         │
│  ────────────                    │  ────                        │
│                                  │                               │
│  Full Name *                     │  ┌───────────────────────┐   │
│  ┌───────────────────────┐       │  │                       │   │
│  │                       │       │  │    [Interactive       │   │
│  └───────────────────────┘       │  │     Google Map]       │   │
│                                  │  │                       │   │
│  Email *                         │  │    📍 Our Location    │   │
│  ┌───────────────────────┐       │  │                       │   │
│  │                       │       │  └───────────────────────┘   │
│  └───────────────────────┘       │                               │
│                                  │  123 Alliance Way            │
│  Message *                       │  Global City, GC 00000       │
│  ┌───────────────────────┐       │                               │
│  │                       │       │                               │
│  │                       │       │                               │
│  └───────────────────────┘       │                               │
│                                  │                               │
│  [Send Message]                  │                               │
│                                  │                               │
└──────────────────────────────────┴───────────────────────────────┘
```

---

## Admin Interface

### UX Settings Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  UX SETTINGS                                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ GENERAL │ CONTACT │ PAYMENT │ EMAIL │ HUMANITARIAN │ THEME ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  CONTACT SECTIONS                                [+ Add Section] │
│  ─────────────────────────────────────────────                  │
│                                                                  │
│  ┌──────┬────────────────┬──────────┬────────┬────────┬──────┐ │
│  │ Ord │ Name           │ Layout   │ Fields │ Status │ Acts │ │
│  ├──────┼────────────────┼──────────┼────────┼────────┼──────┤ │
│  │  1  │ General Contact│ 2-Col    │ 5      │ Active │ ⋮    │ │
│  │  2  │ Register       │ Full     │ 5      │ Active │ ⋮    │ │
│  │  3  │ Media Inquiry  │ Split    │ 4      │ Draft  │ ⋮    │ │
│  └──────┴────────────────┴──────────┴────────┴────────┴──────┘ │
│                                                                  │
│  SUBMISSIONS                                    [View All →]    │
│  ─────────────────────────────────────────────                  │
│  New: 12│ Read: 45│ Replied: 38│ Spam: 3                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Section Editor

```
┌─────────────────────────────────────────────────────────────────┐
│  EDIT SECTION: General Contact                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  SECTION DETAILS                                                 │
│  ─────────────────────────────────────────────                  │
│                                                                  │
│  Name *                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ General Contact                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Slug *                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ general                                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Title                                                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Get in Touch                                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layout                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Two Column▼                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Destination Email                                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ contact@newworldalliances.com                             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  FORM FIELDS                                     [+ Add Field]   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌────────┬──────────┬────────┬──────────┬───────┬──────┐       │
│  │ Label  │ Type     │ Req'd  │ Width    │ Order │ Acts │       │
│  ├────────┼──────────┼────────┼──────────┼───────┼──────┤       │
│  │ Name   │ Text     │ ✅    │ Half     │ 1     │ ⋮    │       │
│  │ Email  │ Email    │ ✅    │ Half     │ 2     │ ⋮    │       │
│  │ Phone  │ Phone    │ ❌    │ Half     │ 3     │ ⋮    │       │
│  │ Subject│ Select   │ ✅    │ Half     │ 4     │ ⋮    │       │
│  │ Message│ Textarea │ ✅    │ Full     │ 5     │ ⋮    │       │
│  └────────┴──────────┴────────┴──────────┴───────┴──────┘       │
│                                                                  │
│  [Cancel]                              [Save Section]            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Submissions Viewer

```
┌─────────────────────────────────────────────────────────────────┐
│  CONTACT SUBMISSIONS                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Filters: [All Status ▼] [All Sections ▼] [Date Range]  [Search]│
│                                                                  │
│  ┌──────────┬─────────────┬────────┬─────────────┬────────┬────┐│
│  │ Date     │ From        │ Section│ Subject     │ Status │ Acts││
│  ├──────────┼─────────────┼────────┼─────────────┼────────┼────┤│
│  │ Mar 24   │ John Doe    │ General│ Partnership │ New    │ ⋮  ││
│  │ Mar 23   │ Sarah Smith │ Reg    │ -           │ Read   │ ⋮  ││
│  │ Mar 22   │ Mike Brown  │ General│ Media       │ Replied│ ⋮  ││
│  └──────────┴─────────────┴────────┴─────────────┴────────┴────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ SUBMISSION DETAILS                                          ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │ From: john.doe@example.com                                  ││
│  │ Date: March 24, 2024 at 10:30 AM                            ││
│  │                                                              ││
│  │ Name: John Doe                                               ││
│  │ Email: john.doe@example.com                                  ││
│  │ Phone: +1 (555) 123-4567                                     ││
│  │ Subject: Partnership                                         ││
│  │                                                              ││
│  │ Message:                                                     ││
│  │ "I'm interested in partnering with NWA for..."              ││
│  │                                                              ││
│  │ Admin Notes:                                                 ││
│  │ ┌──────────────────────────────────────────────────────────┐││
│  │ │                                                          │││
│  │ └──────────────────────────────────────────────────────────┘││
│  │                                                              ││
│  │ [Mark as Read] [Reply via Email] [Mark as Spam] [Archive]   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Endpoints

```
GET    /api/contact/sections                    → List all sections
GET    /api/contact/sections/[slug]             → Get section by slug
POST   /api/contact/sections                    → Create section (admin)
PUT    /api/contact/sections/[id]               → Update section (admin)
DELETE /api/contact/sections/[id]               → Delete section (admin)

GET    /api/contact/submissions                 → List submissions (admin)
GET    /api/contact/submissions/[id]            → Get submission (admin)
POST   /api/contact/submit                      → Submit form (public)
PUT    /api/contact/submissions/[id]/status     → Update status (admin)
POST   /api/contact/submissions/[id]/reply      → Reply via email (admin)
```

---

## Email Templates

### Notification Email (to Admin)

```html
Subject: New Contact Form Submission - {{section_name}}

A new contact form submission has been received.

Section: {{section_name}}
Date: {{submitted_at}}

---
From: {{name}}
Email: {{email}}
Phone: {{phone}}
Subject: {{subject}}

Message:
{{message}}
---

View in Admin: {{admin_url}}
```

### Confirmation Email (to User)

```html
Subject: Thank you for contacting New World Alliances

Dear {{name}},

Thank you for reaching out to New World Alliances. We have received your message and will respond within 48 hours.

Your submission:
{{summary}}

Best regards,
The NWA Team
```

---

## Tasks

### Phase 1: Database
- [ ] Create Prisma schema for contact models
- [ ] Run migration
- [ ] Seed default contact sections

### Phase 2: Admin Interface
- [ ] Create UX Settings dashboard
- [ ] Create section CRUD
- [ ] Create field builder UI
- [ ] Create submissions viewer

### Phase 3: Frontend
- [ ] Create dynamic contact page
- [ ] Implement form layouts
- [ ] Add form validation
- [ ] Implement submission flow

### Phase 4: Email Integration
- [ ] Set up email templates
- [ ] Configure notification emails
- [ ] Add confirmation emails
- [ ] Implement reply functionality

---

## Related Specs

- Authentication & RBAC
- Email Service Configuration
