# New World Alliances - Project Guidelines

## Verification Requirements

### UI Verification (Chrome DevTools MCP)
**IMPORTANT:** Always use Chrome DevTools MCP to verify UI work in the browser:
- Use `mcp__chrome-devtools__take_snapshot` to check page structure and accessibility
- Use `mcp__chrome-devtools__take_screenshot` to visually verify layouts
- Use `mcp__chrome-devtools__list_console_messages` to check for JavaScript errors
- Use `mcp__chrome-devtools__list_network_requests` to verify API calls
- Use `mcp__chrome-devtools__navigate_page` to test navigation
- Verify responsive design with `mcp__chrome-devtools__resize_page`

### API Verification (curl)
**IMPORTANT:** Use `curl` via the Bash tool to verify API endpoints after implementation:
- Test all CRUD operations (GET, POST, PUT, PATCH, DELETE)
- Verify request validation with invalid inputs
- Test authentication and authorization checks
- Check error responses match expected format
- Example: `curl -s http://localhost:3000/api/admin/promo-codes | jq .`

### Unit/Integration Testing (Vitest)
**IMPORTANT:** This project uses **Vitest** (not Jest) for TypeScript/React testing:
- Vitest is the modern standard for Vite/Turbopack-based Next.js projects
- Native ESM and TypeScript support without Babel config
- Use `@testing-library/react` for component testing
- Use `@testing-library/jest-dom` for DOM assertions
- Test files: `*.test.ts` or `*.test.tsx` co-located with source files
- Run: `npx vitest` for watch mode, `npx vitest run` for single run
- Mock external deps with `vi.mock()` (built into Vitest)

### Web Search Prime
**IMPORTANT:** Always use Web Search Prime (`mcp__web-search-prime__web_search_prime`) to ensure you are using the most up-to-date code and patterns for 2026:
- Search for latest package versions and compatibility
- Verify current best practices for Next.js, React, Prisma, Tailwind CSS
- Check for breaking changes in dependencies
- Confirm current API patterns and conventions

## Development Standards

### Security - Zero Trust
**IMPORTANT:** Assume every user at every level could be a threat - visitors, members, admins alike. Anyone can become disgruntled, compromised, or curious. Treat all input as hostile.
- NEVER trust client-side data - revalidate and recalculate everything server-side
- NEVER trust role-based access alone - add business logic constraints (e.g., admin cannot verify own nomination)
- NEVER expose internal IDs, states, or error details to the client
- ALWAYS rate limit public endpoints - brute force, scraping, and abuse come from anyone
- ALWAYS use atomic database operations for financial/state changes (promo codes, payments, approvals)
- ALWAYS log admin actions with who, what, when, and from where
- ALWAYS return generic error messages - never leak whether something exists or not

### Code Organization
- Keep all files under 500 lines of code
- Create directories with meaningful structure for complex features
- Use tab-based refactoring: `users/manage/personaldetails.tsx|contactdetails.tsx`

### Git Workflow
- Use `git add .` after every change
- Write commit messages relative to the changes made
- Always commit working, tested code

### Before Removing Code
- Investigate the use case and proposed purpose
- Check if code is incomplete and needs further work
- Search for existing code before creating new code

## Tech Stack (2026)
- Next.js 16.2.1 with App Router and Turbopack
- React 19.2.4
- TypeScript 5
- Tailwind CSS v4
- Prisma 7 with PostgreSQL
- Framer Motion for animations
- Redis for caching and sessions
- MinIO for object storage

## Design System - Humanite Theme
- Primary Teal: #14B8A7
- Accent Orange: #F97316
- Warm Gold: #D4A574
- Dark Background: #1F2937, #0A0A1F

@AGENTS.md
