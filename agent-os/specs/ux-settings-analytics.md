# UX Settings & Analytics Dashboard Specification

## Overview

A comprehensive admin dashboard that provides:
1. **Analytics** - Visitor stats, countries, page views, document downloads
2. **Site Settings** - All configurable options in one place
3. **Module Management** - Contact sections, document settings, etc.

---

## Architecture

### Dashboard Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  ADMIN DASHBOARD                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ OVERVIEW                                           [Last 30d▼]││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  👥 12,450        📄 45,230       📥 1,234      🌍 89       ││
│  │  Visitors         Page Views      Downloads     Countries   ││
│  │  ↑ 12%            ↑ 8%            ↑ 23%         ↑ 3         ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────┐ ┌─────────────────────┐                │
│  │ TOP PAGES           │ │ TOP DOCUMENTS       │                │
│  │ ──────────          │ │ ────────────        │                │
│  │ /resources/ordin... │ │ Foundational Ord... │                │
│  │ 3,450 views         │ │ 456 downloads       │                │
│  │                     │ │                     │                │
│  │ /about              │ │ New Farmers Ord...  │                │
│  │ 2,120 views         │ │ 312 downloads       │                │
│  │                     │ │                     │                │
│  │ /humanitarian       │ │ Charge Sheet        │                │
│  │ 1,890 views         │ │ 234 downloads       │                │
│  └─────────────────────┘ └─────────────────────┘                │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ VISITORS BY COUNTRY                                         ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │ 🇺🇸 United States  ████████████████████ 4,521 (36%)        ││
│  │ 🇬🇧 United Kingdom ████████████ 2,134 (17%)                 ││
│  │ 🇦🇺 Australia      ████████ 1,456 (12%)                     ││
│  │ 🇨🇦 Canada         ██████ 987 (8%)                          ││
│  │ 🇩🇪 Germany        █████ 756 (6%)                           ││
│  │ 🇳🇿 New Zealand    ████ 623 (5%)                            ││
│  │ 🇫🇷 France         ███ 534 (4%)                             ││
│  │ 🇪🇸 Spain          ███ 412 (3%)                             ││
│  │ Other             ████ 1,027 (8%)                           ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// SITE SETTINGS (Global Configuration)
// ============================================
model SiteSetting {
  id          String   @id @default(cuid())
  key         String   @unique
  value       Json
  type        SettingType
  category    SettingCategory
  label       String
  description String?
  isPublic    Boolean  @default(false)
  sortOrder   Int      @default(0)
  updatedAt   DateTime @updatedAt
  updatedBy   String?

  @@map("site_settings")
}

enum SettingType {
  STRING
  TEXT
  NUMBER
  BOOLEAN
  JSON
  COLOR
  IMAGE
  FILE
  SELECT
  MULTISELECT
}

enum SettingCategory {
  GENERAL
  SEO
  APPEARANCE
  CONTACT
  PAYMENT
  DOCUMENTS
  EMAIL
  SECURITY
  ANALYTICS
  HUMANITARIAN
  SOCIAL
}

// ============================================
// ANALYTICS - PAGE VIEWS
// ============================================
model PageView {
  id          String   @id @default(cuid())
  path        String// URL path
  title       String?// Page title
  visitorId   String?// Anonymous visitor ID

  // Visitor Info
  ipAddress   String?
  userAgent   String?
  referrer    String?
  country     String?
  city        String?

  // Session
  sessionId   String?
  duration    Int?// Seconds on page

  timestamp   DateTime @default(now())

  @@index([path])
  @@index([timestamp])
  @@index([country])
  @@map("page_views")
}

// ============================================
// ANALYTICS - DOCUMENT STATS
// ============================================
model DocumentStat {
  id           String   @id @default(cuid())
  documentId   String

  // Event Type
  eventType    DocumentEventType
  visitorId    String?

  // Visitor Info
  ipAddress    String?
  country      String?

  timestamp    DateTime @default(now())

  @@index([documentId])
  @@index([eventType])
  @@index([timestamp])
  @@map("document_stats")
}

enum DocumentEventType {
  VIEW
  DOWNLOAD
  PREVIEW
}

// ============================================
// ANALYTICS - DAILY AGGREGATES
// ============================================
model DailyStat {
  id          String   @id @default(cuid())
  date        DateTime @db.Date
  type        StatType

  // Metrics
  count       Int      @default(0)
  metadata    Json?// Additional data

  createdAt   DateTime @default(now())

  @@unique([date, type])
  @@map("daily_stats")
}

enum StatType {
  VISITORS
  PAGE_VIEWS
  DOCUMENT_VIEWS
  DOCUMENT_DOWNLOADS
  NEW_REGISTRATIONS
  CONTACT_SUBMISSIONS
  PAYMENTS
}

// ============================================
// ANALYTICS - COUNTRY STATS
// ============================================
model CountryStat {
  id          String   @id @default(cuid())
  countryCode String// ISO country code
  countryName String
  date        DateTime @db.Date

  visitors    Int      @default(0)
  pageViews   Int      @default(0)

  @@unique([countryCode, date])
  @@map("country_stats")
}

// ============================================
// VISITOR SESSIONS
// ============================================
model VisitorSession {
  id          String   @id @default(cuid())
  visitorId   String// Persistent visitor ID (cookie)

  // Session Info
  landingPage String?
  exitPage    String?
  duration    Int?// Total session duration
  pageCount   Int      @default(0)

  // Visitor Info
  ipAddress   String?
  userAgent   String?
  country     String?
  city        String?
  device      String?// mobile, tablet, desktop
  browser     String?
  os          String?

  // Attribution
  referrer    String?
  utmSource   String?
  utmMedium   String?
  utmCampaign String?

  startedAt   DateTime @default(now())
  endedAt     DateTime?

  @@index([visitorId])
  @@index([startedAt])
  @@map("visitor_sessions")
}
```

---

## Settings Structure

### Settings by Category

```typescript
const settingsStructure = {
  // ==========================================
  // GENERAL SETTINGS
  // ==========================================
  general: {
    site_name: {
      type: 'STRING',
      label: 'Site Name',
      value: 'New World Alliances',
      isPublic: true
    },
    site_tagline: {
      type: 'STRING',
      label: 'Site Tagline',
      value: 'Guardians of Humanity\'s Agency',
      isPublic: true
    },
    site_description: {
      type: 'TEXT',
      label: 'Site Description',
      value: '...',
      isPublic: true
    },
    site_logo: {
      type: 'IMAGE',
      label: 'Logo',
      value: '/images/logo.png',
      isPublic: true
    },
    site_favicon: {
      type: 'IMAGE',
      label: 'Favicon',
      value: '/favicon.ico',
      isPublic: true
    },
    footer_text: {
      type: 'TEXT',
      label: 'Footer Text',
      value: '© 2024 New World Alliances',
      isPublic: true
    }
  },

  // ==========================================
  // SEO SETTINGS
  // ==========================================
  seo: {
    meta_title: {
      type: 'STRING',
      label: 'Default Meta Title',
      value: 'New World Alliances'
    },
    meta_description: {
      type: 'TEXT',
      label: 'Default Meta Description',
      value: '...'
    },
    meta_keywords: {
      type: 'STRING',
      label: 'Meta Keywords',
      value: 'sovereignty, diplomacy, governance'
    },
    og_image: {
      type: 'IMAGE',
      label: 'Default OG Image',
      value: '/images/og-default.png'
    },
    twitter_handle: {
      type: 'STRING',
      label: 'Twitter Handle',
      value: '@nwa'
    },
    google_site_verification: {
      type: 'STRING',
      label: 'Google Site Verification',
      value: ''
    }
  },

  // ==========================================
  // APPEARANCE SETTINGS
  // ==========================================
  appearance: {
    primary_color: {
      type: 'COLOR',
      label: 'Primary Color',
      value: '#3B82F6',
      isPublic: true
    },
    secondary_color: {
      type: 'COLOR',
      label: 'Secondary Color',
      value: '#1E40AF',
      isPublic: true
    },
    accent_color: {
      type: 'COLOR',
      label: 'Accent Color',
      value: '#F59E0B',
      isPublic: true
    },
    font_heading: {
      type: 'SELECT',
      label: 'Heading Font',
      value: 'Inter',
      options: ['Inter', 'Roboto', 'Open Sans', 'Lato']
    },
    font_body: {
      type: 'SELECT',
      label: 'Body Font',
      value: 'Inter',
      options: ['Inter', 'Roboto', 'Open Sans', 'Lato']
    },
    dark_mode_default: {
      type: 'BOOLEAN',
      label: 'Dark Mode Default',
      value: false,
      isPublic: true
    },
    header_style: {
      type: 'SELECT',
      label: 'Header Style',
      value: 'default',
      options: ['default', 'centered', 'minimal']
    }
  },

  // ==========================================
  // CONTACT SETTINGS
  // ==========================================
  contact: {
    contact_email: {
      type: 'STRING',
      label: 'Contact Email',
      value: 'contact@newworldalliances.com'
    },
    contact_phone: {
      type: 'STRING',
      label: 'Contact Phone',
      value: ''
    },
    contact_address: {
      type: 'TEXT',
      label: 'Contact Address',
      value: ''
    },
    contact_map_coordinates: {
      type: 'STRING',
      label: 'Map Coordinates',
      value: '',
      description: 'Format: latitude,longitude'
    },
    email_notifications: {
      type: 'BOOLEAN',
      label: 'Email Notifications',
      value: true
    },
    notification_email: {
      type: 'STRING',
      label: 'Notification Email',
      value: 'admin@newworldalliances.com'
    }
  },

  // ==========================================
  // DOCUMENT SETTINGS
  // ==========================================
  documents: {
    max_file_size: {
      type: 'NUMBER',
      label: 'Max File Size (MB)',
      value: 50
    },
    allowed_file_types: {
      type: 'MULTISELECT',
      label: 'Allowed File Types',
      value: ['pdf', 'doc', 'docx'],
      options: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg']
    },
    enable_versioning: {
      type: 'BOOLEAN',
      label: 'Enable Versioning',
      value: false
    },
    auto_generate_thumbnails: {
      type: 'BOOLEAN',
      label: 'Auto-Generate Thumbnails',
      value: true
    },
    require_login_to_download: {
      type: 'BOOLEAN',
      label: 'Require Login to Download',
      value: false
    },
    track_downloads: {
      type: 'BOOLEAN',
      label: 'Track Downloads',
      value: true
    },
    default_access_level: {
      type: 'SELECT',
      label: 'Default Access Level',
      value: 'PUBLIC',
      options: ['PUBLIC', 'REGISTERED', 'MEMBER', 'ADMIN']
    }
  },

  // ==========================================
  // PAYMENT SETTINGS (Stripe)
  // ==========================================
  payment: {
    stripe_enabled: {
      type: 'BOOLEAN',
      label: 'Enable Stripe Payments',
      value: true
    },
    stripe_test_mode: {
      type: 'BOOLEAN',
      label: 'Test Mode',
      value: true
    },
    stripe_publishable_key: {
      type: 'STRING',
      label: 'Stripe Publishable Key',
      value: ''
    },
    stripe_secret_key: {
      type: 'STRING',
      label: 'Stripe Secret Key',
      value: '',
      encrypted: true
    },
    stripe_webhook_secret: {
      type: 'STRING',
      label: 'Stripe Webhook Secret',
      value: '',
      encrypted: true
    },
    default_currency: {
      type: 'SELECT',
      label: 'Default Currency',
      value: 'USD',
      options: ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'NZD']
    },
    tax_enabled: {
      type: 'BOOLEAN',
      label: 'Enable Tax Collection',
      value: false
    },
    tax_rate: {
      type: 'NUMBER',
      label: 'Tax Rate (%)',
      value: 0
    }
  },

  // ==========================================
  // EMAIL SETTINGS
  // ==========================================
  email: {
    smtp_host: {
      type: 'STRING',
      label: 'SMTP Host',
      value: ''
    },
    smtp_port: {
      type: 'NUMBER',
      label: 'SMTP Port',
      value: 587
    },
    smtp_user: {
      type: 'STRING',
      label: 'SMTP Username',
      value: ''
    },
    smtp_password: {
      type: 'STRING',
      label: 'SMTP Password',
      value: '',
      encrypted: true
    },
    from_email: {
      type: 'STRING',
      label: 'From Email',
      value: 'noreply@newworldalliances.com'
    },
    from_name: {
      type: 'STRING',
      label: 'From Name',
      value: 'New World Alliances'
    }
  },

  // ==========================================
  // SECURITY SETTINGS
  // ==========================================
  security: {
    require_email_verification: {
      type: 'BOOLEAN',
      label: 'Require Email Verification',
      value: true
    },
    allow_registration: {
      type: 'BOOLEAN',
      label: 'Allow User Registration',
      value: true
    },
    password_min_length: {
      type: 'NUMBER',
      label: 'Minimum Password Length',
      value: 8
    },
    require_2fa: {
      type: 'BOOLEAN',
      label: 'Require 2FA for Admins',
      value: false
    },
    session_timeout: {
      type: 'NUMBER',
      label: 'Session Timeout (minutes)',
      value: 60
    },
    rate_limit_enabled: {
      type: 'BOOLEAN',
      label: 'Enable Rate Limiting',
      value: true
    },
    rate_limit_requests: {
      type: 'NUMBER',
      label: 'Rate Limit (requests per minute)',
      value: 60
    }
  },

  // ==========================================
  // ANALYTICS SETTINGS
  // ==========================================
  analytics: {
    analytics_enabled: {
      type: 'BOOLEAN',
      label: 'Enable Analytics',
      value: true
    },
    track_authenticated_users: {
      type: 'BOOLEAN',
      label: 'Track Authenticated Users',
      value: true
    },
    anonymize_ips: {
      type: 'BOOLEAN',
      label: 'Anonymize IP Addresses',
      value: true
    },
    retention_days: {
      type: 'NUMBER',
      label: 'Data Retention (days)',
      value: 365
    },
    google_analytics_id: {
      type: 'STRING',
      label: 'Google Analytics ID',
      value: ''
    }
  },

  // ==========================================
  // HUMANITARIAN GLOBE SETTINGS
  // ==========================================
  humanitarian: {
    globe_enabled: {
      type: 'BOOLEAN',
      label: 'Enable Humanitarian Globe',
      value: true,
      isPublic: true
    },
    globe_auto_rotate: {
      type: 'BOOLEAN',
      label: 'Auto-Rotate Globe',
      value: true,
      isPublic: true
    },
    globe_rotation_speed: {
      type: 'NUMBER',
      label: 'Rotation Speed',
      value: 0.5,
      isPublic: true
    },
    globe_default_zoom: {
      type: 'NUMBER',
      label: 'Default Zoom Level',
      value: 150,
      isPublic: true
    },
    show_severity_legend: {
      type: 'BOOLEAN',
      label: 'Show Severity Legend',
      value: true,
      isPublic: true
    }
  },

  // ==========================================
  // SOCIAL MEDIA SETTINGS
  // ==========================================
  social: {
    facebook_url: {
      type: 'STRING',
      label: 'Facebook URL',
      value: '',
      isPublic: true
    },
    twitter_url: {
      type: 'STRING',
      label: 'Twitter/X URL',
      value: '',
      isPublic: true
    },
    linkedin_url: {
      type: 'STRING',
      label: 'LinkedIn URL',
      value: '',
      isPublic: true
    },
    youtube_url: {
      type: 'STRING',
      label: 'YouTube URL',
      value: '',
      isPublic: true
    },
    instagram_url: {
      type: 'STRING',
      label: 'Instagram URL',
      value: '',
      isPublic: true
    }
  }
}
```

---

## Admin Interface

### Settings Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  SETTINGS                                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ General │ SEO │ Appearance │ Contact │ Documents │ Payment  ││
│  │ Email │ Security │ Analytics │ Humanitarian │ Social       ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  GENERAL SETTINGS                                                │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Site Name *                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ New World Alliances                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Site Tagline                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Guardians of Humanity's Agency                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Site Logo                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [current-logo.png]              [Upload New] [Remove]     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Footer Text                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ © 2024 New World Alliances. All rights reserved.          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [Save Changes]                                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Analytics Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  ANALYTICS                                     [Today▼] [Export]│
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ OVERVIEW                                                    ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       ││
│  │  │ VISITORS │ │ PAGE VIEWS│ │ DOWNLOADS│ │ BOUNCE   │       ││
│  │  │  12,450  │ │  45,230  │ │  1,234   │ │  42%     │       ││
│  │  │  ↑ 12%   │ │  ↑ 8%    │ │  ↑ 23%   │ │  ↓ 5%    │       ││
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘       ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ TRAFFIC OVER TIME                                           ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │     [Line chart showing visitors over time]                 ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌──────────────────────────┐ ┌──────────────────────────┐      │
│  │ TOP PAGES                │ │ TRAFFIC SOURCES          │      │
│  │ ──────────               │ │ ──────────────           │      │
│  │                          │ │                          │      │
│  │ /resources/ordinances    │ │ Direct         45%       │      │
│  │ 3,450 views (8%)         │ │ Google         32%       │      │
│  │                          │ │ Social         15%       │      │
│  │ /about                   │ │ Referral       8%        │      │
│  │ 2,120 views (5%)         │ │                          │      │
│  │                          │ │                          │      │
│  │ /humanitarian            │ │                          │      │
│  │ 1,890 views (4%)         │ │                          │      │
│  │                          │ │                          │      │
│  │ /contact                 │ │                          │      │
│  │ 1,456 views (3%)         │ │                          │      │
│  └──────────────────────────┘ └──────────────────────────┘      │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ VISITORS BY COUNTRY                                         ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │ [World map heatmap]or [Bar chart]                         ││
│  │                                                              ││
│  │ 🇺🇸 US  4,521 (36%)  │ 🇬🇧 UK  2,134 (17%)  │ 🇦🇺 AU  1,456 (12%)││
│  │ 🇨🇦 CA  987 (8%)      │ 🇩🇪 DE  756 (6%)    │ 🇳🇿 NZ  623 (5%)  ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ DOCUMENT ANALYTICS                                          ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │ MOST VIEWED              │ MOST DOWNLOADED                  ││
│  │ ────────────             │ ───────────────                  ││
│  │ Foundational Ordinance   │ Foundational Ordinance           ││
│  │ 2,345 views              │ 456 downloads                    ││
│  │                          │                                  ││
│  │ New Farmers Ordinance    │ New Farmers Ordinance            ││
│  │ 1,890 views              │ 312 downloads                    ││
│  │                          │                                  ││
│  │ Charge Sheet             │ UN Relationship                  ││
│  │ 1,234 views              │ 234 downloads                    ││
│  │                          │                                  ││
│  └──────────────────────────┴───────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ DEVICE BREAKDOWN                                            ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │ 💻 Desktop  65%  ████████████████████████████              ││
│  │ 📱 Mobile   28%  ████████████                               ││
│  │ 📟 Tablet   7%   ███                                        ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Analytics Service

### Tracking Service

```typescript
// src/lib/services/analytics-service.ts

export class AnalyticsService {
  /**
   * Track a page view
   */
  static async trackPageView({
    path,
    title,
    visitorId,
    sessionId,
    req
  }: {
    path: string
    title?: string
    visitorId?: string
    sessionId?: string
    req?: NextApiRequest
  }) {
    const ip = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress
    const userAgent = req?.headers['user-agent']
    const referrer = req?.headers['referer']

    // Get geo info from IP
    const geo = await this.getGeoFromIp(ip)

    await prisma.pageView.create({
      data: {
        path,
        title,
        visitorId,
        sessionId,
        ipAddress: this.anonymizeIp(ip),
        userAgent,
        referrer,
        country: geo?.country,
        city: geo?.city
      }
    })

    // Update daily stats
    await this.incrementDailyStat('PAGE_VIEWS')
    if (geo?.country) {
      await this.incrementCountryStat(geo.country, geo.countryName)
    }
  }

  /**
   * Track document event
   */
  static async trackDocumentEvent({
    documentId,
    eventType,
    visitorId,
    req
  }: {
    documentId: string
    eventType: DocumentEventType
    visitorId?: string
    req?: NextApiRequest
  }) {
    const ip = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress
    const geo = await this.getGeoFromIp(ip)

    await prisma.documentStat.create({
      data: {
        documentId,
        eventType,
        visitorId,
        ipAddress: this.anonymizeIp(ip),
        country: geo?.country
      }
    })

    // Update document counters
    if (eventType === 'VIEW') {
      await prisma.document.update({
        where: { id: documentId },
        data: { viewCount: { increment: 1 } }
      })
      await this.incrementDailyStat('DOCUMENT_VIEWS')
    } else if (eventType === 'DOWNLOAD') {
      await prisma.document.update({
        where: { id: documentId },
        data: { downloadCount: { increment: 1 } }
      })
      await this.incrementDailyStat('DOCUMENT_DOWNLOADS')
    }
  }

  /**
   * Get analytics summary
   */
  static async getSummary(days: number = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const [
      visitors,
      pageViews,
      documentViews,
      documentDownloads,
      topPages,
      topCountries,
      topDocuments
    ] = await Promise.all([
      this.getUniqueVisitors(startDate),
      this.getTotalPageViews(startDate),
      this.getTotalDocumentViews(startDate),
      this.getTotalDocumentDownloads(startDate),
      this.getTopPages(startDate, 10),
      this.getTopCountries(startDate, 10),
      this.getTopDocuments(startDate, 10)
    ])

    return {
      visitors,
      pageViews,
      documentViews,
      documentDownloads,
      topPages,
      topCountries,
      topDocuments
    }
  }

  /**
   * Anonymize IP address
   */
  private static anonymizeIp(ip: string | undefined): string | null {
    if (!ip) return null
    // Remove last octet for IPv4
    const parts = ip.split('.')
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`
    }
    return ip
  }
}
```

### Analytics Middleware

```typescript
// src/middleware.ts

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { AnalyticsService } from '@/lib/services/analytics-service'

export async function middleware(request: NextRequest) {
  // Skip static files and API routes
  if (
    request.nextUrl.pathname.startsWith('/_next') ||
    request.nextUrl.pathname.startsWith('/api') ||
    request.nextUrl.pathname.startsWith('/static')
  ) {
    return NextResponse.next()
  }

  // Get or create visitor ID
  let visitorId = request.cookies.get('visitor_id')?.value
  if (!visitorId) {
    visitorId = crypto.randomUUID()
  }

  // Track page view (async, don't wait)
  AnalyticsService.trackPageView({
    path: request.nextUrl.pathname,
    visitorId,
    req: request as any
  }).catch(console.error)

  // Set visitor cookie
  const response = NextResponse.next()
  response.cookies.set('visitor_id', visitorId, {
    maxAge: 365 * 24 * 60 * 60, // 1 year
    httpOnly: true,
    sameSite: 'lax'
  })

  return response
}
```

---

## API Endpoints

```
# Settings API
GET    /api/admin/settings                        → Get all settings
GET    /api/admin/settings/[category]             → Get category settings
PUT    /api/admin/settings/[category]             → Update category settings

# Analytics API
GET    /api/admin/analytics/summary               → Get analytics summary
GET    /api/admin/analytics/pages                 → Get page analytics
GET    /api/admin/analytics/countries             → Get country analytics
GET    /api/admin/analytics/documents             → Get document analytics
GET    /api/admin/analytics/realtime              → Get realtime visitors

# Public Settings API (for frontend)
GET    /api/settings/public                       → Get public settings
```

---

---

## Ambassador Analytics

### Dashboard Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  AMBASSADOR ANALYTICS                          [Last 30 days ▼] │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ TOTAL    │ │ NEW THIS │ │ PENDING  │ │ ACTIVE   │           │
│  │ AMBASS.  │ │ MONTH    │ │ REGISTR. │ │ STATUS   │           │
│  │   1,247  │ │    89    │ │    12    │ │  1,198   │           │
│  │  ↑ 15%   │ │  ↑ 23%   │ │          │ │  96%     │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ REGISTRATIONS OVER TIME                                     ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │     [Line/Bar chart showing registrations per day/week]     ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌──────────────────────────┐ ┌──────────────────────────┐      │
│  │ AMBASSADORS BY COUNTRY   │ │ PACKAGE DISTRIBUTION     │      │
│  │ ──────────────────────── │ │ ────────────────────     │      │
│  │                          │ │                          │      │
│  │ 🇺🇸 United States  423   │ │ Individual      45%      │      │
│  │ 🇬🇧 United Kingdom 234   │ │ Senior          12%      │      │
│  │ 🇦🇺 Australia      189   │ │ Family - Basic  28%      │      │
│  │ 🇨🇦 Canada         145   │ │ Family - Extended 15%    │      │
│  │ 🇩🇪 Germany        98    │ │                          │      │
│  │ Other            158     │ │                          │      │
│  │                          │ │                          │      │
│  │ [View on Globe →]        │ │                          │      │
│  └──────────────────────────┘ └──────────────────────────┘      │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ PAY IT FORWARD METRICS                                      ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │  Pool Size          Sponsored    Waitlist    Sponsor Rate   ││
│  │  ─────────          ─────────    ─────────   ─────────────  ││
│  │    45 spots          234 total      12        18% of reg    ││
│  │                                                              ││
│  │  HARDSHIP APPLICATIONS                                       ││
│  │  ───────────────────────                                     ││
│  │  Pending: 5  │  Approved: 234  │  Denied: 12  │  Rate: 95%  ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ REVENUE ANALYTICS                                           ││
│  │ ─────────────────────────────────────────────────────────── ││
│  │                                                              ││
│  │  Total Revenue      This Month    Avg Order    MRR Trend   ││
│  │  $124,500           $8,920        $99           ↑ 12%      ││
│  │                                                              ││
│  │  BY PACKAGE                                                  ││
│  │  ──────────                                                  ││
│  │  Individual: $56,100 (45%)                                  ││
│  │  Family Basic: $34,860 (28%)                                ││
│  │  Family Extended: $27,975 (22%)                             ││
│  │  Senior: $5,565 (5%)                                        ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Ambassador Metrics API

```typescript
// GET /api/admin/analytics/ambassadors
interface AmbassadorAnalytics {
  overview: {
    total: number;
    newThisMonth: number;
    pendingRegistrations: number;
    activeRate: number;
  };
  registrationsOverTime: Array<{
    date: string;
    count: number;
  }>;
  byCountry: Array<{
    countryCode: string;
    countryName: string;
    count: number;
    percentage: number;
  }>;
  byPackage: Array<{
    packageId: string;
    packageName: string;
    count: number;
    percentage: number;
    revenue: number;
  }>;
  payItForward: {
    poolSize: number;
    totalSponsored: number;
    waitlistSize: number;
    sponsorRate: number;
    hardship: {
      pending: number;
      approved: number;
      denied: number;
      approvalRate: number;
    };
  };
  revenue: {
    total: number;
    thisMonth: number;
    averageOrderValue: number;
    trend: number;
    byPackage: Array<{
      packageName: string;
      revenue: number;
      percentage: number;
    }>;
  };
}
```

---

## Approved Devices (Device Trust)

### Overview

A security feature that requires users to approve new devices via email before accessing their account. Similar to banking security - if a user logs in from an unrecognized device, they must verify it through an email link.

### User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  DEVICE APPROVAL FLOW                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. USER LOGS IN                                                 │
│     ─────────────                                                │
│     - Email + Password submitted                                 │
│     - System checks device fingerprint                           │
│                                                                  │
│  2. DEVICE CHECK                                                 │
│     ─────────────                                                │
│     ┌─────────────────┐    ┌─────────────────┐                  │
│     │ Known Device?   │───▶│ Allow Login     │                  │
│     │     YES         │    │ Continue to     │                  │
│     └─────────────────┘    │ Dashboard       │                  │
│            │               └─────────────────┘                  │
│            NO                                                    │
│            ▼                                                     │
│     ┌─────────────────┐                                          │
│     │ Block Login     │                                          │
│     │ Send Approval   │                                          │
│     │ Email           │                                          │
│     └─────────────────┘                                          │
│            │                                                     │
│            ▼                                                     │
│  3. APPROVAL EMAIL                                               │
│     ────────────────                                             │
│     ┌─────────────────────────────────────────────────┐         │
│     │ New Device Login Detected                        │         │
│     │ ─────────────────────────────                    │         │
│     │                                                  │         │
│     │ A login attempt was made from a new device:      │         │
│     │                                                  │         │
│     │ 🖥️ Device: Chrome on Windows                     │         │
│     │ 📍 Location: Sydney, Australia                   │         │
│     │ 🕐 Time: March 27, 2026 at 2:34 PM              │         │
│     │                                                  │         │
│     │ Was this you?                                    │         │
│     │                                                  │         │
│     │ [✅ Yes, Approve This Device]                    │         │
│     │                                                  │         │
│     │ [❌ No, This Wasn't Me]                          │         │
│     │                                                  │         │
│     │ This link expires in 15 minutes.                 │         │
│     └─────────────────────────────────────────────────┘         │
│                                                                  │
│  4. USER CLICKS "APPROVE"                                        │
│     ──────────────────────                                       │
│     - Device added to trusted list                              │
│     - User redirected to login (auto-complete)                  │
│     - Email notification sent: "Device approved"                │
│                                                                  │
│  5. USER CLICKS "NOT ME"                                         │
│     ────────────────────                                         │
│     - Login blocked                                              │
│     - Account flagged for review                                │
│     - Security alert email sent                                 │
│     - All devices require re-approval (optional)                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Device Fingerprinting

```typescript
// Device information collected
interface DeviceInfo {
  // Browser fingerprint
  userAgent: string;        // Full UA string
  browser: string;          // Chrome, Firefox, Safari, etc.
  browserVersion: string;   // 122.0.0
  os: string;               // Windows, macOS, Linux, iOS, Android
  osVersion: string;        // 11, 14, etc.

  // Screen info
  screenWidth: number;
  screenHeight: number;
  colorDepth: number;
  pixelRatio: number;

  // Timezone
  timezone: string;         // Australia/Sydney
  language: string;         // en-AU

  // Hardware (if available)
  cores: number;            // CPU cores
  memory: number;           // RAM in GB (if available)

  // Generated hash
  fingerprint: string;      // SHA-256 hash of above
}
```

### Database Schema

```prisma
// ============================================
// APPROVED DEVICES
// ============================================
model ApprovedDevice {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])

  // Device Identification
  fingerprint String   @unique  // Hash of device characteristics
  nickname    String?           // "My MacBook", "Office PC"

  // Device Info
  browser     String            // Chrome, Firefox, Safari
  browserVersion String?
  os          String            // Windows, macOS, iOS, Android
  osVersion   String?
  deviceType  DeviceType        @default(DESKTOP)

  // Screen Info
  screenWidth   Int?
  screenHeight  Int?

  // Location (from IP at time of approval)
  ipAddress   String?
  country     String?
  city        String?

  // Status
  status      DeviceStatus @default(PENDING)
  approvedAt  DateTime?
  approvedBy  String?      // IP or session that approved
  expiresAt   DateTime?    // Optional expiration

  // Activity Tracking
  lastUsedAt  DateTime @default(now())
  usedCount   Int      @default(0)

  // Metadata
  createdAt   DateTime @default(now())

  @@index([userId])
  @@index([fingerprint])
  @@map("approved_devices")
}

enum DeviceType {
  DESKTOP
  LAPTOP
  TABLET
  MOBILE
  UNKNOWN
}

enum DeviceStatus {
  PENDING     // Awaiting approval
  APPROVED    // User approved
  BLOCKED     // User blocked this device
  EXPIRED     // Approval expired
}

// ============================================
// DEVICE APPROVAL TOKENS
// ============================================
model DeviceApprovalToken {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])

  // Token
  token       String   @unique
  fingerprint String           // Device being approved

  // Device info at request time
  deviceInfo  Json              // Full DeviceInfo object

  // Expiry
  expiresAt   DateTime
  usedAt      DateTime?
  used        Boolean  @default(false)

  // Action taken
  action      DeviceApprovalAction?

  createdAt   DateTime @default(now())

  @@index([token])
  @@index([userId])
  @@map("device_approval_tokens")
}

enum DeviceApprovalAction {
  APPROVED
  DENIED
}

// Add to User model
model User {
  // ... existing fields

  devices              ApprovedDevice[]
  deviceApprovalTokens DeviceApprovalToken[]

  // Settings
  requireDeviceApproval Boolean @default(true)
}
```

### Settings

```typescript
// Security settings for device approval
const deviceSecuritySettings = {
  require_device_approval: {
    type: 'BOOLEAN',
    label: 'Require Device Approval',
    value: true,
    description: 'Users must approve new devices via email'
  },
  device_approval_expiry_minutes: {
    type: 'NUMBER',
    label: 'Approval Link Expiry (minutes)',
    value: 15,
    description: 'How long approval links remain valid'
  },
  max_approved_devices: {
    type: 'NUMBER',
    label: 'Maximum Approved Devices',
    value: 10,
    description: 'Maximum devices per user (0 = unlimited)'
  },
  device_reapproval_on_password_change: {
    type: 'BOOLEAN',
    label: 'Require Re-approval on Password Change',
    value: true,
    description: 'Clear approved devices when password changes'
  },
  notify_new_device_login: {
    type: 'BOOLEAN',
    label: 'Notify on New Device Login',
    value: true,
    description: 'Send email when login from approved device'
  }
}
```

### Admin Interface

```
┌─────────────────────────────────────────────────────────────────┐
│  USER DEVICES - John Smith (john@example.com)                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Device Approval: [ENABLED]                                     │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ APPROVED DEVICES (3)                              [Add New] ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │ 🖥️ My MacBook Pro                          [Approved]       ││
│  │    Chrome 122 · macOS 14 · Sydney, AU                       ││
│  │    Last used: 2 hours ago · 45 logins                       ││
│  │    [Block] [Remove]                                         ││
│  │                                                              ││
│  │ 📱 iPhone 15                                [Approved]       ││
│  │    Safari · iOS 17 · Sydney, AU                             ││
│  │    Last used: 1 day ago · 23 logins                         ││
│  │    [Block] [Remove]                                         ││
│  │                                                              ││
│  │ 💻 Office PC                                [Approved]       ││
│  │    Firefox · Windows 11 · Melbourne, AU                     ││
│  │    Last used: 5 days ago · 12 logins                        ││
│  │    [Block] [Remove]                                         ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ PENDING APPROVALS (1)                                       ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │ 🖥️ Unknown Device                           [Pending]       ││
│  │    Chrome · Windows 10 · Brisbane, AU                       ││
│  │    Requested: 5 minutes ago                                  ││
│  │    [Approve] [Deny]                                         ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ BLOCKED DEVICES (0)                                         ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  [Revoke All Devices] [Export Device Log]                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### API Endpoints

```
# Device Management
GET    /api/user/devices                     → List user's devices
DELETE /api/user/devices/[id]                → Remove a device
POST   /api/user/devices/[id]/block          → Block a device
POST   /api/user/devices/revoke-all          → Revoke all devices

# Device Approval
GET    /api/device/approve?token=xxx         → Approve device (from email)
GET    /api/device/deny?token=xxx            → Deny device (from email)
POST   /api/admin/users/[id]/devices/approve → Admin approve device
POST   /api/admin/users/[id]/devices/block   → Admin block device

# Admin
GET    /api/admin/users/[id]/devices         → Get user's devices
```

### Email Templates

```typescript
// 1. Device Approval Request
const deviceApprovalEmail = {
  subject: 'Approve Your New Device - New World Alliances',
  template: 'device-approval',
  data: {
    deviceName: 'Chrome on Windows',
    location: 'Sydney, Australia',
    time: 'March 27, 2026 at 2:34 PM',
    approveUrl: 'https://.../api/device/approve?token=xxx',
    denyUrl: 'https://.../api/device/deny?token=xxx',
    expiresIn: '15 minutes'
  }
}

// 2. Device Approved Confirmation
const deviceApprovedEmail = {
  subject: 'Device Approved - New World Alliances',
  template: 'device-approved',
  data: {
    deviceName: 'Chrome on Windows',
    approvedAt: 'March 27, 2026 at 2:35 PM'
  }
}

// 3. Security Alert (Denied Device)
const securityAlertEmail = {
  subject: 'Security Alert - Unrecognized Device Denied',
  template: 'security-alert',
  data: {
    deviceName: 'Chrome on Windows',
    location: 'Brisbane, Australia',
    time: 'March 27, 2026 at 2:34 PM',
    action: 'denied',
    reviewDevicesUrl: 'https://.../account/devices'
  }
}
```

---

## Tasks

### Phase 1: Database
- [x] Create Prisma schema for settings and analytics
- [x] Add ambassador analytics models
- [x] Add approved device models
- [x] Run migration
- [x] Seed default settings

### Phase 2: Settings Service
- [ ] Create SettingsService for CRUD
- [ ] Create public settings API
- [ ] Implement settings caching

### Phase 3: Analytics Tracking
- [x] Create AnalyticsService
- [x] Implement getSummary with visitor/page view tracking
- [x] Implement getAmbassadorAnalytics with full metrics
- [ ] Implement page view tracking (middleware integration)
- [ ] Implement document event tracking
- [ ] Set up daily aggregation

### Phase 4: Device Approval System
- [ ] Create device fingerprinting utility
- [ ] Create DeviceApprovalService
- [ ] Implement login device check middleware
- [ ] Create approval email templates
- [ ] Create approval/denial endpoints
- [ ] Create user device management page

### Phase 5: Admin Interface
- [ ] Create settings pages by category
- [x] Create analytics dashboard page (/admin/analytics)
- [x] Create ambassador analytics section with:
  - [x] Overview stats (total, active, new this month, pending)
  - [x] Ambassadors by country
  - [x] Package distribution
  - [x] Pay It Forward metrics
  - [x] Revenue analytics
- [ ] Create device management admin view
- [ ] Add charts and visualizations
- [ ] Implement export functionality

### Phase 6: Frontend Integration
- [ ] Create settings hooks
- [ ] Integrate public settings
- [ ] Add analytics tracking to pages
- [ ] Add device fingerprinting to login flow

---

## Related Specs

- Authentication & RBAC
- Document Management System
- Contact Form & UX Settings
- Payment Integration (Stripe)
- Humanitarian Globe
- Email Templates System
