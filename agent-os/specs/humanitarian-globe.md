# Humanitarian Globe Specification

## Overview

An interactive 3D globe visualization that displays **both humanitarian crises AND humanitarian projects** (organizations/initiatives working for humanity) Users can:

- Spin the globe and click on markers to view details
- **Toggle between viewing Crises and Projects** using a filter
- See where help is needed AND who is helping

All data is managed through the UX Settings admin panel.

---

## Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    HUMANITARIAN GLOBE FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ADMIN                      DATABASE              FRONTEND       │
│  ─────                      ────────              ────────       │
│                                                                  │
│  Add Crisis/Project ─────► GlobeMarker ─────────► Globe Render  │
│  Set Location                 (with type)           Markers        │
│  Add Details                                       Popups        │
│                                                                  │
│  USER INTERACTION:                                              │
│  1. Select View: [Crises | Projects | All]                      │
│  2. Spin Globe ───────► Click Marker ───────► View Details      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Marker Types

| Type | Color | Icon | Description |
|------|-------|------|-------------|
| **Crisis** | Red/Orange/Yellow | ⚠️ Alert | Problems needing attention |
| **Project** | Green/Blue | ✅ Heart | Organizations/initiatives helping |

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// GLOBE MARKERS (Unified model for both types)
// ============================================
model GlobeMarker {
  id          String   @id @default(cuid())

  // Marker Type
  markerType  MarkerType// CRISIS or PROJECT

  // Basic Info
  title       String
  slug        String   @unique
  summary     String   @db.Text
  description String?  @db.Text

  // Location
  country     String// e.g., "Ukraine", "Yemen"
  region      String?// e.g., "Eastern Europe", "Middle East"
  latitude    Float// Decimal coordinates
  longitude   Float

  // Categorization
  category    MarkerCategory
  severity    Severity     @default(HIGH)
  status      MarkerStatus @default(ACTIVE)

  // Media
  imageUrl    String?// Optional image
  videoUrl    String?// Optional video link
  logoUrl     String?// For projects - organization logo

  // Links
  websiteUrl  String?// Project website or source
  donateUrl   String?// Donation link
  contactUrl  String?// Contact for projects

  // ==========================================
  // PROJECT-SPECIFIC FIELDS
  // ==========================================

  // Organization Info
  organization      String?// Organization name
  organizationType  OrganizationType?// NGO, Non-profit, Government, etc.
  organizationLogo  String?// Organization logo URL

  // Contact Info
  contactName       String?// Primary contact name
  contactEmail      String?// Contact email
  contactPhone      String?// Contact phone

  // People
  staffCount        Int?      // Number of paid staff
  volunteerCount    Int?      // Number of volunteers
  volunteersNeeded  Int?      // Volunteers they need

  // Funding
  budget            Decimal?  @db.Decimal(15, 2)
  fundingNeeded     Decimal?  @db.Decimal(15, 2)
  currency          String?   @default("USD")

  // Timeline
  startDate         DateTime?// When project started
  endDate           DateTime?// Expected/actual end date

  // Impact Metrics
  peopleHelped      Int?      // Number of people helped
  peopleTarget      Int?      // Target number to help
  communitiesServed Int?      // Number of communities

  // Coverage
  coverageType      CoverageType? @default(SINGLE)
  coverageCountries Json?// Array of country codes for multi-country

  // Resources Needed (JSON array)
  resourcesNeeded   Json?// [{ name, quantity, urgency }]
  urgentNeeds       Json?// Array of urgent need descriptions

  // Admin
  projectManager    String?// User ID managing this project

  // Display
  featured    Boolean  @default(false)
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)

  // Dates
  reportedAt  DateTime @default(now())
  updatedAt   DateTime?
  expiresAt   DateTime?// Optional expiration

  // Stats
  viewCount   Int      @default(0)

  // Relations
  sponsors    ProjectSponsor[]

  createdAt   DateTime @default(now())
  updatedAt_  DateTime @updatedAt

  @@index([country])
  @@index([category])
  @@index([markerType])
  @@index([status])
  @@map("globe_markers")
}

// ============================================
// PROJECT SPONSORS
// ============================================
model ProjectSponsor {
  id          String   @id @default(cuid())
  projectId   String
  project     GlobeMarker @relation(fields: [projectId], references: [id], onDelete: Cascade)

  // Sponsor Info
  name        String// Sponsor name
  logoUrl     String?// Sponsor logo
  websiteUrl  String?// Sponsor website
  amount      Decimal?  @db.Decimal(15, 2)
  currency    String?   @default("USD")
  isPublic    Boolean   @default(true)// Show publicly?

  createdAt   DateTime @default(now())

  @@index([projectId])
  @@map("project_sponsors")
}

// ============================================
// ENUMS
// ============================================
enum MarkerType {
  CRISIS// Problems/issues needing attention
  PROJECT// Organizations/initiatives helping
}

enum OrganizationType {
  NGO// Non-governmental organization
  NON_PROFIT// Non-profit organization
  GOVERNMENT// Government agency
  UN_AGENCY// UN agency (UNICEF, WHO, etc.)
  FAITH_BASED// Religious/faith-based organization
  COMMUNITY// Community-based organization
  CORPORATE// Corporate CSR initiative
  OTHER// Other type
}

enum CoverageType {
  SINGLE// Single country/location
  REGIONAL// Multiple countries in a region
  GLOBAL// Worldwide operation
}

enum MarkerCategory {
  // Crisis Categories
  CONFLICT        // War, armed conflict
  FAMINE          // Food insecurity, hunger
  DISASTER        // Natural disasters
  DISPLACEMENT    // Refugees, IDPs
  HEALTH          // Disease outbreaks, healthcare
  CLIMATE         // Climate-related crises
  HUMAN_RIGHTS    // Human rights violations
  POVERTY         // Extreme poverty

  // Project Categories
  FOOD_AID        // Food distribution, farming support
  MEDICAL         // Healthcare, medical aid
  EDUCATION       // Schools, training programs
  SHELTER         // Housing, refugee support
  CLEAN_WATER     // Water access projects
  HUMANITARIAN    // General humanitarian aid
  DEVELOPMENT     // Community development
  ADVOCACY        // Human rights, policy work
}

enum Severity {
  CRITICAL// Immediate life-threatening / Major impact
  HIGH// Severe impact
  MEDIUM// Moderate impact
  LOW// Ongoing concern
}

enum MarkerStatus {
  ACTIVE// Currently happening / Operating
  ESCALATING// Getting worse
  IMPROVING// Situation improving
  COMPLETED// Project completed
  PAUSED// Temporarily paused
  RESOLVED// No longer active
  ARCHIVED// Historical record
}
```

---

## Field Summary

### Crisis Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | String | ✅ | Crisis name |
| summary | Text | ✅ | Brief description |
| country | String | ✅ | Affected country |
| category | Enum | ✅ | Crisis category |
| severity | Enum | ✅ | Critical/High/Medium/Low |
| latitude/longitude | Float | ✅ | Location coordinates |

### Project Fields

| Category | Fields |
|----------|--------|
| **Organization** | organization, organizationType, organizationLogo |
| **Contact** | contactName, contactEmail, contactPhone |
| **People** | staffCount, volunteerCount, volunteersNeeded |
| **Funding** | budget, fundingNeeded, currency |
| **Timeline** | startDate, endDate |
| **Impact** | peopleHelped, peopleTarget, communitiesServed |
| **Coverage** | coverageType, coverageCountries |
| **Needs** | resourcesNeeded (JSON), urgentNeeds (JSON) |
| **Admin** | projectManager (User ID) |

### Sponsor Fields

| Field | Type | Description |
|-------|------|-------------|
| name | String | Sponsor name |
| logoUrl | String | Sponsor logo URL |
| websiteUrl | String | Sponsor website |
| amount | Decimal | Funding amount |
| isPublic | Boolean | Show publicly? |

---

## Frontend Display

### Globe Page with Toggle

```
┌─────────────────────────────────────────────────────────────────┐
│  HUMANITARIAN ISSUES & PROJECTS AROUND THE WORLD               │
│  Explore where help is needed and who is helping                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ VIEW FILTER                                                 ││
│  │                                                              ││
│  │  [⚠️ Crises] [✅ Projects] [🌍 All]          ││
│  │      23          15           38                             ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                              ││
│  │                                                              ││
│  │                     [3D SPINNING GLOBE]                     ││
│  │                                                              ││
│  │  🔴 Ukraine(Crisis)    🟢 Red Cross(Project)                ││
│  │  🟡 Sudan(Crisis)       🟢 UNICEF(Project)                  ││
│  │  🔴 Gaza(Crisis)        🟢 Doctors Without Borders          ││
│  │                                                              ││
│  │                    [Interactive Markers]                     ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌──────────┐┌──────────┐                                      │
│  │ CRISIS   ││ PROJECT  │  LEGEND                              │
│  │ LEGEND   ││ LEGEND   │  ──────                              │
│  │ ────── ││ ────── │  🔴 Critical                         │
│  │ 🔴 Critical││ 🟢 Food Aid │  🟠 High                             │
│  │ 🟠 High   ││ 🟢 Medical │  🟡 Medium                           │
│  │ 🟡 Medium ││ 🟢 Shelter │  🟢 Low                              │
│  │ 🟢 Low    ││ 🟢 Education│                                     │
│  └──────────┘└──────────┘                                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Project Detail Panel (Enhanced)

```
┌─────────────────────────────────────────────────────────────────┐
│  DOCTORS WITHOUT BORDERS                                    ✕│
│  ─────────────────────────────────────────────────────────── │
│  ✅ PROJECT │ 🟢 Medical Aid │ Active                        │
│  │                                                              │
│  [Logo] Providing emergency medical care to communities        │
│  │ affected by conflict, natural disasters, and healthcare     │
│  │ crises around the world...                                   │
│  │                                                              │
│  │ 📍 Global (Multiple Countries)                              │
│  │ 🏥 NGO - Médecins Sans Frontières                           │
│  │ 📅 Operating since: 1971                                    │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ IMPACT                                                       │
│  │ ───────                                                      │
│  │ 👤 15M+ helped    │ 🏘️ 450 communities    │ 🎯 20M target      │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ TEAM                                                         │
│  │ ────                                                         │
│  │ 👨 150 staff│ 🙋 500 volunteers│ 🆘 50 volunteers needed     │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ FUNDING                                                      │
│  │ ───────                                                     │
│  │ Budget: $5.0M    │ Need: $1.5M    │ Gap: 30%               │
│  │ [███████████████░░░░░░░░░░░] 70% funded                     │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ SPONSORS                                                     │
│  │ ────────                                                     │
│  │ [UN Logo] [WHO Logo] [Red Cross Logo] [+3 more]             │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ URGENT NEEDS                                                 │
│  │ ───────────                                                  │
│  │ 🔴 Medical Supplies - 1,000 kits (Critical)                 │
│  │ 🟠 Clean Water Tablets - 5,000 units (High)                 │
│  │ 🟡 Blankets - 2,000 needed (Medium)                          │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ CONTACT                                                      │
│  │ ───────                                                     │
│  │ 👤 Dr. Jane Smith (Field Coordinator)                        │
│  │ 📧 field@msf.org│ 📞 +1-555-123-4567                       │
│  │                                                              │
│  │ [Visit Website] [Donate] [Volunteer] [Contact]              │
│  │                                                              │
│  │ Project Admin: John Smith│ Last updated: 2 days ago         │
│  └─────────────────────────────────────────────────────────────┘
```

### Crisis Detail Panel

```
┌─────────────────────────────────────────────────────────────────┐
│  UKRAINE CONFLICT                                            ✕│
│  ─────────────────────────────────────────────────────────── │
│  ⚠️ CRISIS │ 🔴 Critical │ Conflict                        │
│  │                                                              │
│  │ Ongoing armed conflict that began in February 2022,         │
│  │ resulting in significant humanitarian needs including...│
│  │                                                              │
│  │ 📍 Ukraine, Eastern Europe                                  │
│  │ 📅 Reported: February 2022                                  │
│  │ ⚡ Status: Escalating                                        │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ AFFECTED POPULATION                                          │
│  │ ───────────────────                                          │
│  │ 👥 8M+ displaced    │ 🏠 3M+ refugees│ 💔 10K+ casualties   │
│  │                                                              │
│  │ ─────────────────────────────────────────────────────────── │
│  │ ACTIVE HELP (Projects in Region)                            │
│  │ ──────────────────────────────────                          │
│  │ 🟢 Red Cross - Medical Aid (2.3M helped)                    │
│  │ 🟢 UNICEF - Food Aid (1.5M helped)                           │
│  │ 🟢 UNHCR - Shelter (800K helped)                             │
│  │                                                              │
│  │ [Learn More] [Donate to Help] [See Related Projects]        │
│  └─────────────────────────────────────────────────────────────┘
```

---

## Admin Interface

### Projects Management

```
┌─────────────────────────────────────────────────────────────────┐
│  UX SETTINGS > HUMANITARIAN GLOBE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [⚠️ Crises] [✅ Projects] [⚙️ Settings]                          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  PROJECTS                               [+ Add Project]        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Filters: [All Status ▼] [All Categories ▼] [Search...]│
│                                                                  │
│  ┌──────────────┬───────────┬──────────┬─────────┬───────┬────┐│
│  │ Organization │ Category  │ Helped   │ Budget  │Status │⋮  ││
│  ├──────────────┼───────────┼──────────┼─────────┼───────┼────┤│
│  │ Red Cross    │ Medical   │ 2.3M     │ $3.5M   │Active │⋮  ││
│  │ UNICEF       │ Food Aid  │ 1.5M     │ $2.1M   │Active │⋮  ││
│  │ MSF          │ Medical   │ 15M      │ $5.0M   │Active │⋮  ││
│  │ Oxfam        │ Food Aid  │ 890K     │ $1.2M   │Paused │⋮  ││
│  └──────────────┴───────────┴──────────┴─────────┴───────┴────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ PROJECT DETAILS: Doctors Without Borders                     ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │ IMPACT              TEAM              FUNDING                 ││
│  │ People Helped: 15M  Staff: 150       Budget: $5.0M          ││
│  │ Target: 20M         Volunteers: 500   Need: $1.5M           ││
│  │ Communities: 450    Needed: 50        Gap: 30%               ││
│  │                                                              ││
│  │ SPONSORS (3)                      URGENT NEEDS (3)           ││
│  │ • UN - $500K                     • Medical Supplies (1000)   ││
│  │ • WHO - $250K                    • Water Tablets (5000)      ││
│  │ • Red Cross - $100K              • Blankets (2000)           ││
│  │                                                              ││
│  │ [+ Add Sponsor]                  [Edit Project]              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Add/Edit Project Form (Full)

```
┌─────────────────────────────────────────────────────────────────┐
│  ADD HUMANITARIAN PROJECT                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  MARKER TYPE *                                                   │
│  ○ Crisis● Project                                             │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  ORGANIZATION INFO                                              │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Organization Name *                                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Doctors Without Borders                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Organization Type *           Organization Logo                 │
│  ┌──────────────────────┐    ┌──────────────────────────────┐   │
│  │ NGO▼               │    │ [Upload Logo]                 │   │
│  └──────────────────────┘    └──────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  CONTACT INFO                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Contact Name                Contact Email                       │
│  ┌──────────────────────┐    ┌──────────────────────────────┐   │
│  │ Dr. Jane Smith       │    │ field@doctorswithoutborders.org│  │
│  └──────────────────────┘    └──────────────────────────────┘   │
│                                                                  │
│  Contact Phone                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ +1-555-123-4567                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  PROJECT ADMIN                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Project Manager (Admin)                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Select User▼]                                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  BASIC INFO                                                      │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Emergency Medical Care in Conflict Zones                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Summary *                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Providing emergency medical care to communities affected   │   │
│  │ by conflict, natural disasters, and healthcare crises...   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Full Description (Rich Text Editor)                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [B] [I] [U] [Link] [Image]                                │   │
│  │──────────────────────────────────────────────────────────│   │
│  │ Full project description with formatting...               │   │
│  │                                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  LOCATION & COVERAGE                                            │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Coverage Type *                                                 │
│  ● Single Country  ○ Regional  ○ Global                         │
│                                                                  │
│  Country *           Region                                      │
│  ┌──────────────┐    ┌──────────────────────────────────────┐   │
│  │ Global▼     │    │ Multiple Regions                      │   │
│  └──────────────┘    └──────────────────────────────────────┘   │
│                                                                  │
│  Primary Coordinates                                            │
│  ┌─────────────────────────┬─────────────────────────────────┐  │
│  │ Latitude: 0            │ Longitude: 0                     │  │
│  └─────────────────────────┴─────────────────────────────────┘  │
│                                                                  │
│  [📍 Pick on Map]                                                │
│                                                                  │
│  Coverage Countries (for Regional/Global)                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [UA] [PL] [RO] [MD] [+ Add]                               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  PROJECT DETAILS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Category *           Status            Priority                  │
│  ┌──────────────┐    ┌──────────────┐┌──────────────┐            │
│  │ Medical▼    │    │ Active▼     ││ High▼       │            │
│  └──────────────┘    └──────────────┘└──────────────┘            │
│                                                                  │
│  Start Date *          End Date (Expected)                      │
│  ┌──────────────────┐┌──────────────────┐                       │
│  │ 2024-01-15       ││ 2025-12-31       │                       │
│  └──────────────────┘└──────────────────┘                       │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  TEAM & PEOPLE                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Staff Count          Volunteers         Volunteers Needed       │
│  ┌──────────────┐    ┌──────────────┐┌──────────────┐            │
│  │ 150          │    │ 500           ││ 50            │            │
│  └──────────────┘    └──────────────┘└──────────────┘            │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  IMPACT METRICS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  People Helped        Target            Communities Served       │
│  ┌──────────────┐    ┌──────────────┐┌──────────────┐            │
│  │ 15000000     │    │ 20000000     ││ 450           │            │
│  └──────────────┘    └──────────────┘└──────────────┘            │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  FUNDING                                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Annual Budget        Funding Needed      Currency               │
│  ┌──────────────┐    ┌──────────────┐┌──────────────┐            │
│  │ 5000000      │    │ 1500000       ││ USD▼       │            │
│  └──────────────┘    └──────────────┘└──────────────┘            │
│                                                                  │
│  Funding Progress: [███████████████░░░░░░░] 70%                 │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  SPONSORS                                                        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌─────────────┬──────────┬───────────┬─────────┬────────┐     │
│  │ Name        │ Logo     │ Amount    │ Public? │ Actions │     │
│  ├─────────────┼──────────┼───────────┼─────────┼────────┤     │
│  │ UN          │ [logo]   │ $500,000  │ ✓     │ ⋮      │     │
│  │ WHO         │ [logo]   │ $250,000  │ ✓     │ ⋮      │     │
│  │ Red Cross   │ [logo]   │ $100,000  │ ✓     │ ⋮      │     │
│  └─────────────┴──────────┴───────────┴─────────┴────────┘     │
│                                                                  │
│  [+ Add Sponsor]                                                 │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  RESOURCES NEEDED                                               │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌─────────────────────┬──────────┬───────────┬────────┐       │
│  │ Item                │ Quantity │ Urgency   │ Actions│       │
│  ├─────────────────────┼──────────┼───────────┼────────┤       │
│  │ Medical Supplies    │ 1,000    │ Critical  │ ⋮      │       │
│  │ Clean Water Tablets │ 5,000    │ High      │ ⋮      │       │
│  │ Blankets            │ 2,000    │ Medium    │ ⋮      │       │
│  └─────────────────────┴──────────┴───────────┴────────┘       │
│                                                                  │
│  [+ Add Resource Need]                                           │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  LINKS & MEDIA                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Website URL                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://doctorswithoutborders.org                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Donate URL                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://donate.doctorswithoutborders.org                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Project Image                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Upload Image]                                             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DISPLAY OPTIONS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [✓] Featured (show prominently on homepage)                   │
│  [✓] Active (visible on globe)                                  │
│  Sort Order: [1]                                                │
│                                                                  │
│  [Cancel]                              [Save Project]             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Resources Needed JSON Structure

```json
{
  "resourcesNeeded": [
    {
      "id": "res-1",
      "name": "Medical Supplies",
      "description": "First aid kits and medical equipment",
      "quantity": 1000,
      "unit": "kits",
      "urgency": "critical",
      "estimatedCost": 50000,
      "currency": "USD"
    },
    {
      "id": "res-2",
      "name": "Clean Water Tablets",
      "description": "Water purification tablets",
      "quantity": 5000,
      "unit": "packs",
      "urgency": "high",
      "estimatedCost": 5000,
      "currency": "USD"
    }
  ],
  "urgentNeeds": [
    "Medical supplies running low",
    "Additional volunteers needed for field operations"
  ]
}
```

---

## Category Reference

### Crisis Categories

| Category | Icon | Description |
|----------|------|-------------|
| CONFLICT | ⚔️ | War, armed conflict, civil war |
| FAMINE | 🍽 | Food insecurity, hunger crises |
| DISASTER | 🌪️ | Natural disasters |
| DISPLACEMENT | 🏃 | Refugees, internally displaced |
| HEALTH | 🏥 | Disease outbreaks, healthcare crises |
| CLIMATE | 🌡️ | Climate-related crises |
| HUMAN_RIGHTS | ⚖️ | Human rights violations |
| POVERTY | 💰 | Extreme poverty situations |

### Project Categories

| Category | Icon | Description |
|----------|------|-------------|
| FOOD_AID | 🍲 | Food distribution, farming support |
| MEDICAL | 🏥 | Healthcare, medical aid |
| EDUCATION | 📚 | Schools, training programs |
| SHELTER | 🏠 | Housing, refugee support |
| CLEAN_WATER | 💧 | Water access projects |
| HUMANITARIAN | 🤝 | General humanitarian aid |
| DEVELOPMENT | 🏗️ | Community development |
| ADVOCACY | 📢 | Human rights, policy work |

### Organization Types

| Type | Description |
|------|-------------|
| NGO | Non-governmental organization |
| NON_PROFIT | Non-profit organization |
| GOVERNMENT | Government agency |
| UN_AGENCY | UN agency (UNICEF, WHO, etc.) |
| FAITH_BASED | Religious/faith-based organization |
| COMMUNITY | Community-based organization |
| CORPORATE | Corporate CSR initiative |
| OTHER | Other type |

---

## Donation Handling

### Donation Options

Projects can accept donations in two ways:

| Option | Description | Use Case |
|--------|-------------|----------|
| **External Link** | Links to organization's own donation page | Most common - org has their own system |
| **Internal Processing** | Process through NWA Stripe, forward to org | For orgs without payment systems |
| **Both** | Show both options | Maximum flexibility |

### Database Fields

```prisma
// Add to GlobeMarker model
donationType      DonationType     @default(EXTERNAL)
donateUrl         String?// External donation URL
internalDonation  Boolean          @default(false)
// If internal processing enabled:
stripeAccountId   String?// Connected Stripe account for direct transfers
donationGoal      Decimal?         @db.Decimal(15, 2)
totalDonated      Decimal?         @db.Decimal(15, 2)
donationCurrency  String?          @default("USD")

enum DonationType {
  EXTERNAL         // Link to external site
  INTERNAL         // Process through NWA
  BOTH             // Show both options
  NONE             // No donations accepted
}
```

### Donation Tracking Model

```prisma
model ProjectDonation {
  id              String   @id @default(cuid())
  projectId       String
  project         GlobeMarker @relation(fields: [projectId], references: [id])

  // Donation Details
  amount          Decimal  @db.Decimal(15, 2)
  currency        String   @default("USD")

  // Stripe
  stripePaymentIntentId String?
  stripeChargeId        String?

  // Donor (optional - can be anonymous)
  donorId         String?  // User ID if logged in
  donorEmail      String?  // For receipt
  donorName       String?  // For thank you
  isAnonymous     Boolean  @default(false)

  // Message
  message         String?  @db.Text

  // Status
  status          DonationStatus @default(PENDING)

  // Timestamps
  createdAt       DateTime @default(now())
  processedAt     DateTime?

  @@index([projectId])
  @@index([donorId])
  @@map("project_donations")
}

enum DonationStatus {
  PENDING
  SUCCEEDED
  FAILED
  REFUNDED
}

// Add to GlobeMarker model
donations        ProjectDonation[]
```

### Donation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    DONATION FLOW                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  EXTERNAL DONATION (Default)                                    │
│  ──────────────────────────                                     │
│                                                                  │
│  User clicks [Donate] → Opens organization's donation page      │
│                          in new tab                             │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ DOCTORS WITHOUT BORDERS                              ✕│   │
│  │ ...                                                      │   │
│  │ [Visit Website] [Donate on their site →]                │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  INTERNAL DONATION (Optional)                                   │
│  ──────────────────────────────────────────                     │
│                                                                  │
│  User clicks [Donate] → NWA checkout modal                      │
│                          → Stripe processes payment              │
│                          → Funds transferred to org              │
│                          → User gets receipt                     │
│                          → Project total updated                │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ DONATE TO: Doctors Without Borders                       │   │
│  │ ─────────────────────────────────────────────────────── │   │
│  │                                                          │   │
│  │ Your donation helps provide emergency medical care...   │   │
│  │                                                          │   │
│  │ Amount: [● $25  ○ $50  ○ $100  ○ Custom]               │   │
│  │                                                          │   │
│  │ [███████████████░░░░░░░░░░░] $15,000 / $1,500,000 goal  │   │
│  │                                                          │   │
│  │ [Donate $25]                                            │   │
│  │                                                          │   │
│  │ ☐ Make this donation anonymous                          │   │
│  │ ☐ Add a message of support                              │   │
│  │                                                          │   │
│  │ Powered by Stripe                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Admin Donation Settings

```
┌─────────────────────────────────────────────────────────────────┐
│  DONATION SETTINGS (per project)                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Accept Donations                                                │
│  [✓] Enable donations for this project                          │
│                                                                  │
│  Donation Type *                                                 │
│  ● External Link Only (recommended)                              │
│  ○ Internal Processing (through NWA)                             │
│  ○ Both Options                                                  │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  EXTERNAL DONATION                                               │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Donation URL *                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://donate.doctorswithoutborders.org                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  INTERNAL DONATION (if enabled)                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Donation Goal                                                   │
│  ┌──────────────────────┐┌──────────────┐                       │
│  │ 1500000              ││ USD▼       │                       │
│  └──────────────────────┘└──────────────┘                       │
│                                                                  │
│  Stripe Connect Account (for direct transfers)                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Connect Stripe Account]or [acct_xxx] [Disconnect]        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [ ] Allow anonymous donations                                   │
│  [ ] Allow donor messages                                        │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DONATION STATISTICS                                             │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Total Donated: $15,450    │ Donors: 234│ Goal: $1,500,000    │
│  Progress: [███████████████░░░░░░░░░░░] 1%                     │
│                                                                  │
│  [View All Donations]                                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Donation Receipt Email

```html
Subject: Thank you for your donation to Doctors Without Borders

Dear [Name],

Thank you for your generous donation of $25.00 to Doctors Without Borders through New World Alliances.

Your donation will help provide emergency medical care to communities affected by conflict, natural disasters, and healthcare crises around the world.

DONATION DETAILS
─────────────────────────────────
Amount: $25.00 USD
Date: March 24, 2024
Project: Doctors Without Borders
Reference: DON-XXXX-XXXX

[Message if provided]

Thank you for making a difference.

The NWA Team
```

---

## API Endpoints

```
GET    /api/humanitarian/markers                    → List all markers (with type filter)
GET    /api/humanitarian/markers/[slug]             → Get marker details
GET    /api/humanitarian/markers/featured           → Get featured markers
GET    /api/humanitarian/crises                     → List crises only
GET    /api/humanitarian/projects                   → List projects only

POST   /api/admin/humanitarian/markers              → Create marker (admin)
PUT    /api/admin/humanitarian/markers/[id]         → Update marker (admin)
DELETE /api/admin/humanitarian/markers/[id]         → Delete marker (admin)

POST   /api/admin/humanitarian/markers/[id]/sponsors → Add sponsor (admin)
PUT    /api/admin/humanitarian/sponsors/[id]        → Update sponsor (admin)
DELETE /api/admin/humanitarian/sponsors/[id]        → Delete sponsor (admin)

# Donations
POST   /api/humanitarian/[id]/donate                → Create donation session
GET    /api/humanitarian/[id]/donations             → List donations (admin)
GET    /api/humanitarian/[id]/donations/stats       → Donation statistics

GET    /api/admin/humanitarian/settings             → Get globe settings (admin)
PUT    /api/admin/humanitarian/settings             → Update settings (admin)
```

---

## Tasks

### Phase 1: Database
- [ ] Create GlobeMarker model with all fields
- [ ] Create ProjectSponsor model
- [ ] Add all enums (MarkerType, OrganizationType, CoverageType, etc.)
- [ ] Run migration
- [ ] Seed sample crises and projects with sponsors

### Phase 2: Globe Component
- [ ] Set up Three.js/React Three Fiber
- [ ] Create globe with Earth texture
- [ ] Implement marker placement with type differentiation
- [ ] Add filter buttons (Crises/Projects/All)
- [ ] Implement different marker colors by type

### Phase 3: Detail Panels
- [ ] Create enhanced project detail panel
- [ ] Show impact metrics, team, funding
- [ ] Display sponsors with logos
- [ ] Show resources needed
- [ ] Create crisis detail panel with related projects

### Phase 4: Admin Interface
- [ ] Create tabbed management view
- [ ] Build full project form with all sections
- [ ] Add sponsor management inline
- [ ] Add resources needed management
- [ ] Implement coordinate picker
- [ ] Add project manager assignment

### Phase 5: Polish
- [ ] Mobile responsive design
- [ ] Loading states
- [ ] Error handling
- [ ] Performance optimization
- [ ] Funding progress visualization

---

## Dependencies

```json
{
  "dependencies": {
    "three": "^0.160.0",
    "@react-three/fiber": "^8.15.0",
    "@react-three/drei": "^9.92.0",
    "react-leaflet": "^4.2.1",
    "leaflet": "^1.9.4"
  }
}
```

---

## Related Specs

- Authentication & RBAC
- UX Settings Architecture
