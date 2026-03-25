# Resources Restructure Specification

## Overview

Reorganize the resources system into 4 main sections with hierarchical navigation, allowing featured items from each section to be promoted to the homepage.

---

## Structure

### Main Sections (Header Menu Dropdown)

| Section | Slug | Icon | Description |
|---------|------|------|-------------|
| Documents | `documents` | FileText | PDFs, legal docs, ordinances, charge sheets |
| Media | `media` | Play | Videos, audio, podcasts, images |
| Newsletters | `newsletters` | Mail | Periodic updates and insights |
| Help & Support | `help-support` | HelpCircle | Guides, toolkits, FAQs |

### Sub-Categories per Section

```
DOCUMENTS
├── Ordinances
├── Charge Sheets
├── UN Relationship
├── Sovereignty
├── Tacit Agreements
└── Reforming Humanity

MEDIA
├── Videos
├── Audio & Podcasts
└── Images

NEWSLETTERS
└── (chronological list, no sub-categories)

HELP & SUPPORT
├── Guides
├── Toolkits
└── FAQs
```

---

## Database Changes

### Add `section` field to ResourceCategory

```prisma
enum ResourceSection {
  DOCUMENTS
  MEDIA
  NEWSLETTERS
  HELP_SUPPORT
}

model ResourceCategory {
  // ... existing fields
  section     ResourceSection @default(DOCUMENTS)
}
```

### Update Resource model (if needed)

The existing `featured` field can be used for homepage promotion:
- `featured: true` - Appears on homepage in its section
- `featured: false` - Only appears in category listing

---

## Routes

```
/resources                        → Landing page with featured items from all sections
/resources/documents              → Documents section with sidebar
/resources/documents/[category]   → Category page (e.g., /resources/documents/ordinances)
/resources/media                  → Media section with sidebar
/resources/media/[category]       → Category page (e.g., /resources/media/videos)
/resources/newsletters            → Newsletters section (chronological)
/resources/help-support           → Help & Support section with sidebar
/resources/help-support/[category]→ Category page
/resources/[slug]                 → Individual resource detail page
```

---

## Homepage Featured Sections

The homepage should display featured items from each section:

```
┌─────────────────────────────────────────────────────────┐
│  FEATURED DOCUMENTS                                     │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐                   │
│  │ Ordinan │ │ Charge  │ │ UN Rel  │  [View All →]     │
│  └─────────┘ └─────────┘ └─────────┘                   │
├─────────────────────────────────────────────────────────┤
│  FEATURED MEDIA                                          │
│  ┌─────────┐ ┌─────────┐                                │
│  │ Video 1 │ │ Podcast │  [View All →]                  │
│  └─────────┘ └─────────┘                                │
├─────────────────────────────────────────────────────────┤
│  LATEST NEWSLETTERS                                      │
│  ┌─────────────────────────────────────┐ [View All →]  │
│  │ March 2026 Newsletter               │                │
│  │ February 2026 Newsletter            │                │
│  └─────────────────────────────────────┘                │
└─────────────────────────────────────────────────────────┘
```

---

## Category → Section Mapping

| Category | Section |
|----------|---------|
| Ordinances | DOCUMENTS |
| Charge Sheets | DOCUMENTS |
| UN Relationship | DOCUMENTS |
| Sovereignty | DOCUMENTS |
| Tacit Agreements | DOCUMENTS |
| Reforming Humanity | DOCUMENTS |
| Videos | MEDIA |
| Audio & Podcasts | MEDIA |
| Images | MEDIA |
| Newsletters | NEWSLETTERS |
| Help & Support | HELP_SUPPORT |

---

## UI Components

### Header Dropdown
```
Resources ▼
├── Documents
├── Media
├── Newsletters
└── Help & Support
```

### Section Page Layout
```
┌─────────────────────────────────────────────────────────┐
│  [DOCUMENTS] [MEDIA] [NEWSLETTERS] [HELP & SUPPORT]     │  ← Tab navigation
├────────────┬────────────────────────────────────────────┤
│ CATEGORIES │                                            │
│            │  Featured Documents                        │
│ Ordinances │  ┌─────────┐ ┌─────────┐                  │
│ Charge Sht │  │         │ │         │                  │
│ UN Rel     │  └─────────┘ └─────────┘                  │
│ Sovereignty│                                            │
│ Tacit Agree│  All Documents                             │
│ Reform Hum │  ┌─────────┐ ┌─────────┐ ┌─────────┐      │
│            │  │         │ │         │ │         │      │
│            │  └─────────┘ └─────────┘ └─────────┘      │
└────────────┴────────────────────────────────────────────┘
```

---

## Tasks

### Phase 1: Database & Data
- [x] Add `ResourceSection` enum to schema
- [x] Add `section` field to ResourceCategory model
- [x] Run migration
- [x] Update seed data with section assignments

### Phase 2: Routes & Pages
- [x] Create `/resources/documents` page with section layout
- [x] Create `/resources/media` page with section layout
- [x] Create `/resources/newsletters` page with section layout
- [x] Create `/resources/help-support` page with section layout
- [x] Create `/resources/[section]/[category]` dynamic route
- [x] Update existing `/resources` page as landing page
- [x] Move resource detail page to `/resources/resource/[slug]`

### Phase 3: Navigation
- [x] Update header Resources dropdown (4 items only)
- [x] Create section-aware sidebar component
- [x] Add tab navigation within section pages

### Phase 4: Homepage Integration
- [ ] Create FeaturedDocuments section component
- [ ] Create FeaturedMedia section component
- [ ] Create LatestNewsletters section component
- [ ] Create FeaturedHelp section component
- [ ] Update homepage to include featured sections

### Phase 5: Admin Updates
- [ ] Update resource form to include section selection
- [ ] Update category management to assign sections
- [ ] Add "Feature on Homepage" toggle

---

## Sharing System

### Share Options
Each resource (document, media, article) can be shared via:

| Method | Implementation |
|--------|---------------|
| Copy Link | Copy virtual share URL to clipboard |
| Email | Open email client with pre-filled message |
| Facebook | Share dialog with resource preview |
| Twitter/X | Tweet dialog with link and title |
| LinkedIn | Share dialog for professional network |
| WhatsApp | Direct share to WhatsApp |

### Virtual Share Links

```
/resources/share/[shareId]
```

- Unique, short shareable URL
- No expiration (unlike download tokens)
- Tracks share analytics (optional)
- Works for all resource types

### Database Model

**Add to Resource model:**
```prisma
model Resource {
  // ... existing fields
  allowSharing  Boolean @default(true)  // Per-resource sharing toggle
  shareId       String? @unique         // Unique ID for share URL (null if sharing disabled)
  shareCount    Int     @default(0)     // Total share count
}
```

**Share tracking (optional analytics):**
```prisma
model ResourceShareEvent {
  id          String   @id @default(cuid())
  resourceId  String
  resource    Resource @relation(fields: [resourceId], references: [id])
  platform    String   // "copy", "email", "facebook", "twitter", "linkedin", "whatsapp"
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime @default(now())

  @@map("resource_share_events")
}
```

### Admin Toggle

In resource edit form:
```
┌─────────────────────────────────────────────────┐
│  Sharing Options                                 │
│  ┌─────────────────────────────────────────────┐│
│  │ [✓] Allow this resource to be shared        ││
│  │     Share Link: /resources/share/abc123     ││
│  └─────────────────────────────────────────────┘│
└─────────────────────────────────────────────────┘
```

- Default: ON for PUBLIC resources
- Default: OFF for RESTRICTED/MEMBER/ADMIN resources
- Can be toggled manually per resource

### Share Button Component

```
┌─────────────────────────────────┐
│  Share                    [▼]  │
├─────────────────────────────────┤
│  🔗 Copy Link                    │
│  📧 Email                        │
│  📘 Facebook                     │
│  🐦 Twitter / X                  │
│  💼 LinkedIn                     │
│  💬 WhatsApp                     │
└─────────────────────────────────┘
```

### Share Dialog/Modal

When clicking "Email" or other options:
```
┌─────────────────────────────────────────────────┐
│  Share this Resource                        [X] │
├─────────────────────────────────────────────────┤
│                                                  │
│  [Resource Title]                               │
│  [Resource Description Preview]                  │
│                                                  │
│  Share Link:                                     │
│  ┌─────────────────────────────────┐ [Copy]    │
│  │ nwa.org/resources/share/abc123  │            │
│  └─────────────────────────────────┘            │
│                                                  │
│  [Facebook] [Twitter] [LinkedIn] [WhatsApp]     │
│  [Email]                                         │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## Questions / Decisions

1. **Featured limit per section on homepage?** - Suggest 3-4 items each
2. **Should newsletters have sub-categories?** - Currently no, just chronological
3. **Mobile navigation** - Tabs collapse to dropdown on mobile?
4. **Share link expiration?** - Default never, or optional expiry?
5. **Track share analytics?** - View counts per share link?

---

## Tasks (Updated)

### Phase 6: Sharing System
- [x] Create ResourceShare model in schema
- [x] Run migration
- [ ] Create `/resources/share/[shareId]` route
- [ ] Create ShareButton component with dropdown
- [ ] Create ShareModal component
- [ ] Implement copy-to-clipboard functionality
- [ ] Add social media share buttons
- [ ] Add email share (mailto: or form)
- [ ] Add share analytics tracking

---

## Related Specs

- Document Management System (existing)
- Homepage Sections
