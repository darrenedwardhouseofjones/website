# Tech Stack

## Core Framework & Runtime

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.5.0 | Full-stack React framework with App Router |
| **React** | 18.3.1 | UI library |
| **TypeScript** | 5.7.0 | Type-safe JavaScript |
| **Node.js** | ES Modules | Runtime environment |

## Frontend

### Styling & UI
- **Tailwind CSS** (3.4.10) - Utility-first CSS framework
- **shadcn/ui** - Component library built on Radix UI primitives
- **Framer Motion** (11.0.3) - Animation library
- **Lucide React** (0.439.0) - Icon library
- **Next Themes** (0.3.0) - Dark mode support

### Key Radix UI Components
- Accordion, Alert Dialog, Avatar, Checkbox, Dialog
- Dropdown Menu, Popover, Select, Tabs, Toast, Tooltip

### Additional UI Libraries
- **recharts** - Charts & data visualization
- **@tanstack/react-table** - Data tables
- **react-day-picker** - Date picker
- **sonner** - Toast notifications
- **cmdk** - Command palette
- **vaul** - Drawer component
- **embla-carousel-react** - Carousel

## Backend

### API Layer
- **Next.js API Routes** - Serverless API endpoints
- RESTful API design

### Form Handling & Validation
- **react-hook-form** (7.53.0) - Form state management
- **@hookform/resolvers** (3.9.0) - Form resolvers
- **zod** (3.23.8) - Schema validation

## Database & Caching

| Technology | Version | Purpose |
|------------|---------|---------|
| **PostgreSQL** | 15 | Primary relational database |
| **Prisma** | 7.3.0 | ORM with type-safe database access |
| **Redis** (IORedis) | 5.7.0 | Caching, sessions, rate limiting |

## Authentication & Security

| Technology | Version | Purpose |
|------------|---------|---------|
| **NextAuth.js** | 4.24.13 | Authentication framework |
| **@next-auth/prisma-adapter** | 1.0.7 | Prisma integration for auth |
| **bcryptjs** | 2.4.3 | Password hashing |
| **jsonwebtoken** | 9.0.2 | JWT token handling |
| **rate-limiter-flexible** | 7.2.0 | Rate limiting |
| **zxcvbn** | 4.4.2 | Password strength validation |

## Payments

| Technology | Purpose |
|------------|---------|
| **Stripe** | Payment gateway for membership/registration fees |

## File Storage & Processing

| Technology | Version | Purpose |
|------------|---------|---------|
| **MinIO** | 8.0.1 | S3-compatible object storage |
| **@aws-sdk/client-s3** | 3.864.0 | AWS S3 SDK |
| **sharp** | 0.33.5 | Image processing |
| **pdf-lib** | 1.17.1 | PDF manipulation |
| **@pdf-lib/fontkit** | 1.1.1 | Font embedding in PDFs |
| **pdfjs-dist** | 5.4.530 | PDF parsing |
| **react-pdf** | 9.1.0 | PDF viewing in React |
| **bwip-js** | 4.8.0 | Barcode generation |
| **qrcode** | 1.5.4 | QR code generation |

## Email & Communication

| Technology | Version | Purpose |
|------------|---------|---------|
| **nodemailer** | 7.0.10 | Email sending |
| **react-email** | - | Email templates |

## Testing

| Library | Version | Purpose |
|---------|---------|---------|
| **Jest** | 30.2.0 | Unit testing |
| **@testing-library/react** | 16.0.1 | React testing utilities |
| **@testing-library/jest-dom** | 6.5.0 | Jest DOM matchers |
| **jest-axe** | 10.0.0 | Accessibility testing |
| **Cypress** | 13.15.0 | E2E testing |
| **Playwright** | 1.55.1 | E2E testing alternative |

## Code Quality & Tooling

| Library | Version | Purpose |
|---------|---------|---------|
| **ESLint** | 9.9.1 | Linting |
| **@typescript-eslint/eslint-plugin** | 8.45.0 | TypeScript ESLint rules |
| **eslint-plugin-jsx-a11y** | - | Accessibility linting |
| **ts-node** | 10.9.2 | TypeScript execution |
| **tsx** | 4.20.6 | TypeScript execution (modern) |
| **concurrently** | 9.0.1 | Run multiple scripts |

## Infrastructure & DevOps

| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization (Postgres, Redis, MinIO, App) |
| **Docker Compose** | Multi-container orchestration |
| **Standalone Output** | Next.js standalone deployment |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Next.js 15 Application                      │
│  ┌────────────────────┐      ┌────────────────────────────────┐ │
│  │      Frontend      │      │       Backend (API Routes)     │ │
│  │  • React 18        │      │  • NextAuth.js Authentication  │ │
│  │  • Tailwind CSS    │      │  • RESTful Endpoints           │ │
│  │  • shadcn/ui       │      │  • Form Validation (Zod)       │ │
│  │  • Framer Motion   │      │                                │ │
│  └────────────────────┘      └────────────────────────────────┘ │
│                                        │                         │
│                    ┌───────────────────┼───────────────────┐    │
│                    ▼                   ▼                   ▼    │
│            ┌──────────────┐    ┌──────────────┐    ┌─────────┐ │
│            │   Prisma     │    │    Redis     │    │  MinIO  │ │
│            │   (ORM)      │    │   (Cache)    │    │ (Files) │ │
│            └──────────────┘    └──────────────┘    └─────────┘ │
│                    │                                            │
└────────────────────┼────────────────────────────────────────────┘
                     ▼
            ┌──────────────┐
            │  PostgreSQL  │
            │   Database   │
            └──────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     External Services                            │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │    Stripe    │    │    Email     │    │     OAuth    │      │
│  │  (Payments)  │    │   (SMTP)     │    │  Providers   │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # API routes (auth, admin, users, etc.)
│   └── (pages)/            # Page components
├── components/             # React components
│   ├── admin/              # Admin components
│   ├── auth/               # Auth components
│   ├── ui/                 # UI primitives (shadcn/ui)
│   └── ...
├── lib/                    # Core libraries
│   ├── auth.ts             # Authentication config
│   ├── prisma.ts           # Database client
│   ├── redis.ts            # Redis client
│   └── ...
└── types/                  # TypeScript types

prisma/
├── schema.prisma           # Database schema
└── seeds/                  # Database seeds
```

## Key Features

- **Single Port Application** - No separate Vite server needed
- **Server-Side Rendering** - Next.js SSR/SSG capabilities
- **Type Safety** - Full TypeScript coverage end-to-end
- **Authentication** - NextAuth.js with Prisma adapter
- **Role-Based Access Control** - Admin, user, and custom roles
- **File Management** - MinIO for uploads, PDF generation
- **Email Notifications** - Nodemailer with React templates
- **Payment Processing** - Stripe integration
- **Testing Coverage** - Unit, integration, and E2E tests
- **Accessibility** - A11y testing with jest-axe
