# New World Alliances - Specification Index

## Project Overview

**New World Alliances** is a comprehensive platform for sovereignty, people-first diplomacy, and practical global cooperation. This document indexes all technical specifications for the project.

---

## Specification Documents

### 1. Document Management System
**File:** [document-management-system.md](./document-management-system.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Upload, categorize, and display documents |
| **Features** | Categories, tags, access levels, MinIO storage |
| **Navigation** | Header dropdown + page sidebar |
| **Routing** | Dynamic `/resources/[slug]` pages |

**Key Components:**
- Document categories (Ordinances, Charge Sheets, Newsletters, etc.)
- Document upload with MinIO storage
- Access control (Public, Registered, Member, Admin)
- Admin CRUD interface

---

### 2. Authentication & RBAC
**File:** [authentication-rbac.md](./authentication-rbac.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Zero Trust authentication with fine-grained permissions |
| **Features** | Roles, permissions, user overrides, audit logging |
| **Security** | Rate limiting, session management, 2FA support |

**Default Roles:**
| Role | Priority | Description |
|------|----------|-------------|
| Super Admin | 100 | Full system access |
| Admin | 90 | Administrative access |
| Editor | 70 | Content management |
| Member | 50 | Paid member access |
| User | 10 | Basic registered user |

**Permission Structure:**
- Format: `{module}.{action}` (e.g., `documents.create`)
- Individual user permission overrides
- Role-based inheritance

---

### 3. Contact Form & UX Settings
**File:** [contact-form-ux-settings.md](./contact-form-ux-settings.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Configurable contact forms managed via admin |
| **Features** | Multiple sections, custom fields, email notifications |
| **Layouts** | Full-width, two-column, with-map, split |

**Default Sections:**
- General Contact
- Register Interest

**Field Types:**
- Text, Email, Phone, Textarea
- Select, Radio, Checkbox
- Date, Number, File

---

### 4. Payment Integration (Stripe)
**File:** [payment-stripe-ux-settings.md](./payment-stripe-ux-settings.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Membership payments via Stripe |
| **Features** | Plans, subscriptions, webhooks, admin config |
| **Settings** | All Stripe keys in UX Settings |

**Default Plans:**
| Plan | Price | Interval |
|------|-------|----------|
| Free | $0 | - |
| Basic | $9.99 | Monthly |
| Premium | $99 | Yearly |
| Lifetime | $499 | One-time |

---

### 5. Humanitarian Globe
**File:** [humanitarian-globe.md](./humanitarian-globe.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Interactive 3D globe showing humanitarian issues |
| **Technology** | Three.js, React Three Fiber |
| **Features** | Spinning globe, clickable markers, admin management |

**Issue Categories:**
- Conflict, Famine, Disaster, Displacement
- Health, Climate, Human Rights, Poverty

**Severity Levels:**
- Critical (Red), High (Orange), Medium (Yellow), Low (Green)

---

### 6. UX Settings & Analytics
**File:** [ux-settings-analytics.md](./ux-settings-analytics.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Centralized settings + visitor analytics |
| **Features** | All site settings, visitor tracking, document stats |

**Settings Categories:**
| Category | Description |
|----------|-------------|
| General | Site name, logo, footer |
| SEO | Meta tags, OG images |
| Appearance | Colors, fonts, themes |
| Contact | Email, phone, address |
| Documents | File size, types, access |
| Payment | Stripe configuration |
| Email | SMTP settings |
| Security | Passwords, 2FA, rate limits |
| Analytics | Tracking, retention |
| Humanitarian | Globe settings |
| Social | Social media links |

**Analytics Tracked:**
- Visitors (unique, by country)
- Page views
- Document views/downloads
- Traffic sources
- Device breakdown

---

### 7. Media Section
**File:** [media-section.md](./media-section.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Video, article, and podcast content management |
| **Features** | Categories, tags, YouTube/Vimeo embeds, self-hosted |
| **Navigation** | Resources dropdown + page sidebar |

**Media Types:**
- VIDEO - YouTube, Vimeo, or self-hosted
- ARTICLE - Blog posts, written content
- PODCAST - Audio content
- DOCUMENT - PDF embeds
- EXTERNAL - External links

---

### 8. Site Donations (Koha)
**File:** [site-donations-koha.md](./site-donations-koha.md)

| Aspect | Details |
|--------|---------|
| **Purpose** | Site-wide donation system for voluntary contributions |
| **Features** | Donate button, modal, recurring donations, campaigns |
| **Concept** | Koha (Māori) - gift/donation without obligation |

**Donation Types:**
| Type | Description |
|------|-------------|
| One-time | Single donation |
| Monthly | Monthly recurring |
| Yearly | Yearly recurring |

**Key Features:**
- Header donate button
- Donation modal with suggested amounts
- Campaign goal tracking
- Thank you page with receipt
- Admin donations dashboard
- Stripe webhook integration

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 15)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Pages                          Components                       │
│  ├── / (Home)                   ├── Header (Nav Dropdown)        │
│  ├── /about                     ├── Sidebar (Resources)          │
│  ├── /resources/[slug]          ├── DocumentGrid                 │
│  ├── /humanitarian              ├── HumanitarianGlobe            │
│  ├── /contact                   ├── ContactForm                  │
│  ├── /pricing                   └── PricingCards                 │
│  └── /admin/*                                                    │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                        BACKEND (API Routes)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  /api/auth/*                    /api/admin/*                     │
│  /api/documents/*               /api/payments/*                  │
│  /api/contact/*                 /api/analytics/*                 │
│  /api/humanitarian/*            /api/settings/*                  │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                        SERVICES                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PermissionService              DocumentService                  │
│  StripeService                  AnalyticsService                 │
│  EmailService                   SettingsService                  │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                        DATA LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                  │
│  │PostgreSQL│    │  Redis   │    │  MinIO   │                  │
│  │ (Prisma) │    │ (Cache)  │    │ (Files)  │                  │
│  └──────────┘    └──────────┘    └──────────┘                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Foundation
- [ ] Initialize Next.js project with TypeScript
- [ ] Set up Prisma with PostgreSQL
- [ ] Configure Redis and MinIO
- [ ] Implement Authentication & RBAC
- [ ] Apply Design System styles
    - Create GlobalStyle model in UX Settings
    - Set up Tailwind with custom colors
    - Configure CSS custom properties
    - Set up animation utilities
    - Create typography styles

### Phase 2: Core Features
- [ ] Document Management System
- [ ] Contact Forms
- [ ] UX Settings
- [ ] Blog System
    - Blog listing with sidebar
    - Blog post page
    - Category/tag pages
- [ ] Media Section
- [ ] Site Donations (Koha)
    - Donation modal
    - Thank you page
    - Donation dashboard
- [ ] Design System implementation
    - Slide-in animations
    - Section components
    - Card variants
- [ ] Humanitarian Globe with Projects
    - 3D interactive globe
    - Crisis/project markers
    - Filter toggle
    - Project details panel
    - Blog page
    - Globe page
    - About, Contact pages
- [ ] Events/Projects page (maps to humanitarian projects)

### Phase 3: Advanced Features
- [ ] Payment Integration (Stripe)
- [ ] Analytics Dashboard
    - Email notifications
- [ ] Admin dashboard

### Phase 4: Polish & Launch
- [ ] Performance optimization
- [ ] SEO implementation
- [ ] Testing
- [ ] Deployment

---

## Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15.5.0 |
| Language | TypeScript 5.7.0 |
| UI | React 18.3.1, Tailwind CSS 3.4.10, shadcn/ui |
| Database | PostgreSQL 15, Prisma 7.3.0 |
| Cache | Redis (IORedis 5.7.0) |
| Storage | MinIO 8.0.1 |
| Auth | NextAuth.js 4.24.13 |
| Payments | Stripe |
| 3D | Three.js, React Three Fiber |
| Charts | Recharts |

---

## Related Documents

- [Product Mission](../product/mission.md)
- [Product Roadmap](../product/roadmap.md)
- [Tech Stack](../product/tech-stack.md)

---

## Changelog

| Date | Changes |
|------|---------|
| 2024-03-24 | Initial spec creation |
