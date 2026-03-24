# Design System - Humanite-Influenced

## Verification Requirements (2026)

### Chrome DevTools MCP
**CRITICAL:** Always verify your work using Chrome DevTools MCP before marking tasks complete:
- `mcp__chrome-devtools__take_snapshot` - Verify page structure and accessibility tree
- `mcp__chrome-devtools__take_screenshot` - Visual verification of layouts and styling
- `mcp__chrome-devtools__list_console_messages` - Check for JavaScript/React errors
- `mcp__chrome-devtools__list_network_requests` - Verify API calls and resource loading
- `mcp__chrome-devtools__navigate_page` - Test navigation between pages
- `mcp__chrome-devtools__resize_page` - Test responsive design at different breakpoints
- `mcp__chrome-devtools__lighthouse_audit` - Run accessibility and best practices audits

### Web Search Prime
**CRITICAL:** Use Web Search Prime to ensure up-to-date patterns for 2026:
- Verify latest Tailwind CSS v4 syntax and features
- Check React 19 best practices and patterns
- Confirm Next.js 16 App Router conventions
- Search for Prisma 7 configuration patterns
- Validate Framer Motion animation patterns

### Verification Checklist
Before committing any UI changes:
- [ ] Take screenshot to verify visual appearance
- [ ] Check console for errors/warnings
- [ ] Verify responsive design (mobile, tablet, desktop)
- [ ] Run Lighthouse audit for accessibility
- [ ] Confirm animations work correctly
- [ ] Test navigation between pages

---

## Overview

A comprehensive design system based on the Humanite charity template, featuring warm colors, smooth animations, and a modern, clean aesthetic. This system uses CSS custom properties for easy customization via UX Settings admin.

---

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Primary Teal | `#14B8A7` | Primary brand color, buttons, links |
| Primary Teal Dark | `#0D9485` | Hover states, headers |
| Accent Orange | `#F97316` | CTAs, highlights, accents |
| Accent Coral | `#FF6B6B` | Secondary accents, alerts |
| Warm Gold | `#D4A574` | Highlights, special elements |
| Warm Gold Dark | `#B2900` | Headers on hover |

### Neutral Colors
| Name | Hex | Usage |
|------|-----|-------|
| White | `#FFFFFF` | Backgrounds, cards |
| Light Gray | `#F8F9FA` | Borders, dividers |
| Medium Gray | `#6B7280` | Text secondary |
| Dark Gray | `#374151` | Text primary |
| Dark | `#1F2937` | Footer background |

### Semantic Colors
| Name | Hex | Usage |
|------|-----|-------|
| Success Green | `#10B981` | Success states, positive actions |
| Warning Yellow | `#FBBF24` | Warnings, alerts |
| Error Red | `#EF4444` | Errors, destructive actions |
| Info Blue | `#3B82F6` | Information, links |

---

## Typography
### Font Stack
| Purpose | Font | Weight | Size |
|---------|------|---------|------|
| Headings | Poppins | 600-700 | 2.5rem - 4rem |
| Body | Inter | 400 | 0.875rem - 1rem |
| Accent | Poppins | 500 | 1rem - 1.5rem |
| Buttons | Inter | 600 | 0.875rem - 1rem |
| Small Text | Inter | 400 | 0.75rem | 0.875rem |

### Heading Styles
```css
--heading-xl: 4rem /* 64px */
--heading-lg: 3rem /* 48px */
--heading-md: 2.5rem /* 40px */
--heading-sm: 2rem /* 32px */
--heading-xs: 1.5rem /* 24px */
```

### Line Heights
| Element | Line Height |
|---------|-------------|
| Headings | 1.2 - 1.4 |
| Body text | 1.6 - 1.8 |
| Buttons | 1.5 |
| Navigation | 1.5 |

---

## Animation System
### Slide-in Animations
Content sections animate into view as the user scrolls:

```css
/* Slide in from Left */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Slide in from Right */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
/* Slide in from Bottom */
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

### Animation Classes
| Class | Usage |
|------|-------|
| `.animate-slide-left` | Odd sections slide from left |
| `.animate-slide-right` | Even sections slide from right |
| `.animate-slide-up` | Cards, grid items |
| `.animate-fade` | Simple fade transitions |
| `.animate-delay-1` | Staggered animations (delay 100ms) |
| `.animate-delay-2` | Staggered animations (delay 200ms) |
| `.animate-delay-3` | Staggered animations (delay 300ms) |

### Trigger Options
- **Scroll Trigger**: Animation plays when element enters viewport
- **Hover Trigger**: Animation plays on hover (for cards)
- **Click Trigger**: Animation plays on click (modals, dropdowns)

### Animation Duration
| Type | Duration |
|------|----------|
| Fast | 200ms |
| Normal | 400ms |
| Slow | 600ms |
| Spring | 800ms |

---

## Spacing System
### Base Units
```css
--space-xs: 0.25rem  /* 4px */
--space-sm: 0rem    /* 16px */
--space-md: 1.5rem  /* 24px */
--space-lg: 2rem    /* 32px */
--space-xl: 3rem    /* 48px */
--space-2xl: 4rem   /* 64px */
--space-3xl: 6rem   /* 96px */
```
### Section Spacing
| Section | Padding | Margin |
|---------|---------|--------|
| Hero | 6rem top/bottom | Auto |
| Content | 4rem vertical | Auto |
| CTA | 3rem top/bottom | Auto |
| Footer | 3rem top | Auto |

### Container Widths
| Size | Max Width | Padding |
|------|-----------|---------|
| Small | 800px | 1rem |
| Medium | 1000px | 1.5rem |
| Large | 1200px | 2rem |
| Full | 100% | 2rem |

---

## Border Radius
### Element Radii
| Element | Radius |
|---------|--------|
| Buttons | 0.5rem |
| Cards | 0.75rem |
| Images | 0.5rem |
| Inputs | 0.375rem |
| Modals | 1rem |
| Dropdowns | 0.5rem |

### Shadow System
```css
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
```

---

## Component Patterns
### Buttons
| Type | Style | Usage |
|------|-------|-------|
| Primary | Teal background, white text | Main CTAs |
| Secondary | White bg, teal border | Secondary actions |
| Ghost | Transparent | Tertiary actions |
| Icon | Teal text | Icon-only buttons |

### Cards
| Type | Style | Usage |
|------|-------|-------|
| Content | White bg, subtle shadow | Content blocks |
| Feature | Large, image-focused | Feature sections |
| Stats | Centered content | Statistics displays |
| Team | Photo + info | Team member cards |

### Navigation
| Type | Style |
|------|-------|
| Header | Sticky, white background with shadow on scroll |
| Mobile | Hamburger menu, slide-in drawer |
| Dropdown | Fade-in menu with icons |

---

## Page Layout Patterns
### Hero Sections
- Full-width background image or solid color
- Large heading with subheading
- CTA button prominently displayed
- Content slides in from alternating sides

### Content Sections
- Alternating slide-in direction (left/right)
- Two-column or single-column layouts
- Image + text combinations
- Cards for features/stats

### CTA Sections
- Centered content
- Bold heading
- Primary button
- Optional secondary button

---

## Database Schema
### Global Styles Model
```prisma
model GlobalStyle {
  id          String   @id @default(cuid())

  // Colors
  primaryColor       String  @default("#14B8A7")
  primaryColorDark   String  @default("#0D9485")
  accentColor        String  @default("#F97316")
  accentColorHover   String  @default("#EA580C")
  warmGold           String  @default("#D4A574")
  warmGoldDark       String  @default("#B2900")

  // Neutrals
  backgroundColor    String  @default("#FFFFFF")
  textColorPrimary  String  @default("#374151")
  textColorSecondary String @default("#6B7280")
  borderColor        String  @default("#E5E7EB")

  // Typography
  headingFont        String  @default("Poppins")
  bodyFont           String  @default("Inter")
  baseFontSize       String  @default("16")

  // Spacing
  sectionPadding     String  @default("4rem")
  containerMaxWidth  String  @default("1200px")

  // Border Radius
  buttonRadius       String  @default("0.5rem")
  cardRadius         String  @default("0.75rem")
  imageRadius        String  @default("0.5rem")

  // Animation
  animationDuration  String  @default("400ms")
  slideDistance      String  @default("50px")

  // Site Info
  siteName          String?
  logoUrl           String?
  faviconUrl         String?

  updatedAt       DateTime @updatedAt

  @@map("global_styles")
}
```

### Tailwind Config
```javascript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
    colors: {
      primary: {
        DEFAULT: '#14B8A7',
        dark: '#0D9485',
      },
      accent: {
        DEFAULT: '#F97316',
        hover: '#EA580C',
      },
      warm: {
        gold: '#D4A574',
        'gold-dark': '#B2900',
      },
    },
    fontFamily: {
      heading: ['Poppins', 'sans-serif'],
      body: ['Inter', 'sans-serif'],
    },
    animation: {
      'slide-in-left': 'slideInLeft 0.4s ease-out',
      'slide-in-right': 'slideInRight 0.4s ease-out',
      'slide-in-up': 'slideInUp 0.4s ease-out',
      'fade-in': 'fadeIn 0.4s ease-out',
    },
  },
  plugins: [],
}

export default config
```

---

## CSS Custom Properties
```css
/* globals.css */
:root {
  /* Colors */
  --color-primary: #14B8A7;
  --color-primary-dark: #0D9485;
  --color-accent: #F97316;
  --color-accent-hover: #EA580C;
  --color-warm-gold: #D4A574;
  --color-warm-gold-dark: #B2900;

  /* Text */
  --color-text-primary: #374151;
  --color-text-secondary: #6B7280;
  --color-border: #E5E7EB;

  /* Typography */
  --font-heading: 'Poppins', sans-serif;
  --font-body: 'Inter', sans-serif;

  /* Spacing */
  --section-padding: 4rem;
  --container-max-width: 1200px;

  /* Border Radius */
  --radius-button: 0.5rem;
  --radius-card: 0.75rem;
  --radius-image: 0.5rem;

  /* Animation */
  --animation-duration: 400ms;
  --slide-distance: 50px;
}
```

---

## Page Templates
### Home Page Sections
1. **Hero Section** - Full-width, background image, slide-in heading
2. **About Section** - Two columns, image left, text right, slide-right
3. **Causes Section** - Card grid, slide-up animations
4. **Impact Stats** - Number counters, fade-in
5. **Projects/Events** - Featured projects, alternating slide
6. **Blog Preview** - Latest posts, card grid
7. **CTA Section** - Full-width teal, centered content
8. **Donation Section** - Koha button prominently displayed

### About Page Sections
1. **Mission Hero** - Full-width, mission statement
2. **Story Section** - Timeline, alternating slide
3. **Team Section** - Team cards, slide-up
4. **Values Section** - Icon grid
5. **Partners Section** - Logo grid

### Projects/Events Page Sections
1. **Hero** - "Our Projects Around the World"
2. **Filter Bar** - Category, location filters
3. **Project Grid** - Cards with images, slide-up
4. **Load More** - Button for pagination

### Blog Page Sections
1. **Hero** - "Latest News & Updates"
2. **Featured Post** - Large card
3. **Post Grid** - Cards, slide-up
4. **Sidebar** - Categories, recent posts, tags
5. **Pagination** - Numbered pages

### Globe Page Sections
1. **Hero** - "Humanitarian Crisis Map"
2. **Filter Toggle** - Crises/Projects/All
3. **Globe Container** - 3D interactive globe
4. **Marker Details** - Side panel when marker clicked
5. **Statistics** - Crisis/project stats

### Contact Page Sections
1. **Hero** - "Get in Touch"
2. **Contact Form** - Left column
3. **Info Card** - Right column (email, phone, address)
4. **Map Section** - Embedded map

---

## Animation Hook
```typescript
// src/hooks/useScrollAnimation.ts
import { useEffect, useRef, useState } from 'react'

type AnimationDirection = 'left' | 'right' | 'up' | 'fade'

export function useScrollAnimation(
  direction: AnimationDirection = 'up',
  threshold: number = 0.1
) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [threshold])

  const getAnimationClass = () => {
    if (!isVisible) return 'opacity-0'

    switch (direction) {
      case 'left':
        return isVisible ? 'animate-slide-left' : 'opacity-0 -translate-x-[-50px]'
      case 'right':
        return isVisible ? 'animate-slide-right' : 'opacity-0 translate-x-[50px]'
      case 'up':
        return isVisible ? 'animate-slide-up' : 'opacity-0 translate-y-[30px]'
      case 'fade':
        return isVisible ? 'animate-fade' : 'opacity-0'
    }
  }

  return { ref, animationClass: getAnimationClass(), isVisible }
}
```

---

## Admin Interface
### Style Settings Page
```
┌─────────────────────────────────────────────────────────────────┐
│  DESIGN SETTINGS                                                 │
├─────────────────────────────────────────────────────────────────┤│
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  COLORS                                                           │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Primary Color:        [#14B8A7] [Color Picker]                 │
│  Primary Dark:         [#0D9485] [Color Picker]                 │
│                                                                  │
│  Accent Color:         [#F97316] [Color Picker]                │
│  Accent Hover:         [#EA580C] [Color Picker]                │
│                                                                  │
│  Warm Gold:            [#D4A574] [Color Picker]                │
│  Warm Gold Dark:       [#B2900] [Color Picker]                │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  TYPOGRAPHY                                                       │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Heading Font:        [Poppins ▼]                               │
│  Body Font:           [Inter ▼]                                │
│  Base Font Size:      [16px ▼]                                │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  SPACING & LAYOUT                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Section Padding:     [4rem ▼]                                  │
│  Container Width:     [1200px ▼]                                │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  BORDER RADIUS                                                    │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Button Radius:       [0.5rem ▼]                                │
│  Card Radius:         [0.75rem ▼]                              │
│  Image Radius:        [0.5rem ▼]                               │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  ANIMATION                                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Animation Duration:  [400ms ▼]                                 │
│  Slide Distance:     [50px ▼]                                   │
│                                                                  │
│  [Preview Changes]  [Reset to Defaults]  [Save Settings]        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tasks
### Phase 1: Setup
- [ ] Create GlobalStyle Prisma model
- [ ] Add global styles to UX Settings
- [ ] Configure Tailwind with custom colors

### Phase 2: Core Components
- [ ] Create AnimationWrapper component
- [ ] Create Section component with slide-in options
- [ ] Create Card components (Content, Feature, Stats)
- [ ] Create Button variants

### Phase 3: Hooks
- [ ] Implement useScrollAnimation hook
- [ ] Create useGlobalStyles hook
- [ ] Add useMediaQuery for responsive

### Phase 4: Page Templates
- [ ] Create Hero section component
- [ ] Create ContentSection component
- [ ] Create CTASection component
- [ ] Implement page layouts

### Phase 5: Integration
- [ ] Apply styles to existing pages
- [ ] Add blog page
- [ ] Map Events to Projects
- [ ] Integrate Globe page

---

## Related Specs
- UX Settings & Analytics
- Site Donations (Koha)
- Humanitarian Globe
- Media Section
