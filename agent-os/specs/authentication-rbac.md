# Zero Trust Authentication & RBAC Specification

## Overview

A comprehensive authentication system with Zero Trust architecture and fine-grained Role-Based Access Control (RBAC). The system supports both role-based permissions and individual user permissions for maximum flexibility.

---

## Zero Trust Principles

```
┌─────────────────────────────────────────────────────────────────┐
│                    ZERO TRUST ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. NEVER TRUST, ALWAYS VERIFY                                  │
│     - Every request is authenticated                            │
│     - Every action is authorized                                │
│     - Session validation on every request                       │
│                                                                  │
│  2. LEAST PRIVILEGE ACCESS                                      │
│     - Users get minimum permissions needed                      │
│     - Permissions are granular                                  │
│     - Elevated actions require re-authentication                │
│                                                                  │
│  3. ASSUME BREACH                                                │
│     - All data encrypted at rest and transit                    │
│     - Audit logging for all actions                             │
│     - Rate limiting on all endpoints                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// USER
// ============================================
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  emailVerified     DateTime?
  passwordHash      String
  name              String?
  image             String?
  slug              String    @unique

  // Account Status
  status            UserStatus @default(PENDING)
  membershipType    MembershipType @default(FREE)
  membershipExpires DateTime?

  // Security
  twoFactorEnabled  Boolean   @default(false)
  twoFactorSecret   String?
  lastLoginAt       DateTime?
  lastLoginIp       String?
  failedLoginAttempts Int     @default(0)
  lockedUntil       DateTime?

  // Sessions & Tokens
  sessions          Session[]
  accounts          Account[]
  verificationTokens VerificationToken[]
  passwordResets    PasswordReset[]

  // RBAC
  roles             UserRole[]
  permissions       UserPermission[]
  roleAssignments   RoleAssignment[]

  // Audit
  auditLogs         AuditLog[]
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  deletedAt         DateTime?// Soft delete

  @@map("users")
}

// ============================================
// ROLES
// ============================================
model Role {
  id          String    @id @default(cuid())
  name        String    @unique// e.g., "admin", "editor", "member"
  slug        String    @unique// e.g., "admin", "editor", "member"
  description String?
  isSystem    Boolean   @default(false)// Cannot be deleted
  priority    Int       @default(0)// Higher = more permissions

  // Relations
  permissions RolePermission[]
  users       UserRole[]
  assignments RoleAssignment[]

  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("roles")
}

// ============================================
// PERMISSIONS
// ============================================
model Permission {
  id          String    @id @default(cuid())
  name        String    @unique// e.g., "documents.create"
  slug        String    @unique
  description String?
  module      String// e.g., "documents", "users", "settings"
  action      String// e.g., "create", "read", "update", "delete"

  // Relations
  roles       RolePermission[]
  users       UserPermission[]

  createdAt   DateTime  @default(now())

  @@unique([module, action])
  @@map("permissions")
}

// ============================================
// ROLE-PERMISSION RELATION
// ============================================
model RolePermission {
  roleId       String
  permissionId String

  role         Role @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@map("role_permissions")
}

// ============================================
// USER-ROLE RELATION
// ============================================
model UserRole {
  id        String   @id @default(cuid())
  userId    String
  roleId    String
  assignedBy String?
  assignedAt DateTime @default(now())
  expiresAt DateTime?// Optional expiration

  user      User @relation(fields: [userId], references: [id], onDelete: Cascade)
  role      Role @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@unique([userId, roleId])
  @@map("user_roles")
}

// ============================================
// USER-PERMISSION RELATION (Individual Overrides)
// ============================================
model UserPermission {
  id           String   @id @default(cuid())
  userId       String
  permissionId String
  granted      Boolean  @default(true)// true = grant, false = deny
  assignedBy   String?
  assignedAt   DateTime @default(now())
  expiresAt    DateTime?

  user         User @relation(fields: [userId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([userId, permissionId])
  @@map("user_permissions")
}

// ============================================
// ROLE ASSIGNMENT LOG (Audit)
// ============================================
model RoleAssignment {
  id          String   @id @default(cuid())
  userId      String
  roleId      String
  action      String// "assigned", "removed"
  performedBy String
  reason      String?
  createdAt   DateTime @default(now())

  user        User @relation(fields: [userId], references: [id])
  role        Role @relation(fields: [roleId], references: [id])

  @@map("role_assignments")
}

// ============================================
// AUDIT LOG
// ============================================
model AuditLog {
  id          String   @id @default(cuid())
  userId      String?
  action      String// e.g., "user.login", "document.create"
  entity      String?// e.g., "User", "Document"
  entityId    String?
  ipAddress   String?
  userAgent   String?
  details     Json?// Additional context
  createdAt   DateTime @default(now())

  user        User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([action])
  @@index([createdAt])
  @@map("audit_logs")
}

// ============================================
// ENUMS
// ============================================
enum UserStatus {
  PENDING     // Awaiting email verification
  ACTIVE      // Fully active
  SUSPENDED   // Temporarily suspended
  BANNED      // Permanently banned
  INACTIVE    // Haven't logged in for 90+ days
}

enum MembershipType {
  FREE
  BASIC
  PREMIUM
  LIFETIME
}
```

---

## Default Roles & Permissions

### System Roles

| Role | Slug | Priority | Description |
|------|------|----------|-------------|
| Super Admin | `super-admin` | 100 | Full system access, cannot be modified |
| Admin | `admin` | 90 | Administrative access |
| Editor | `editor` | 70 | Content management |
| Member | `member` | 50 | Paid member access |
| User | `user` | 10 | Basic registered user |
| Guest | `guest` | 0 | Unauthenticated user |

### Permission Structure

```
Permission Format: {module}.{action}

Examples:
├── users
│   ├── users.view
│   ├── users.create
│   ├── users.update
│   ├── users.delete
│   └── users.manage_roles
│
├── documents
│   ├── documents.view
│   ├── documents.view_restricted
│   ├── documents.create
│   ├── documents.update
│   ├── documents.delete
│   └── documents.manage_categories
│
├── settings
│   ├── settings.view
│   ├── settings.update
│   └── settings.manage_payment
│
├── humanitarian
│   ├── humanitarian.view
│   ├── humanitarian.create
│   ├── humanitarian.update
│   └── humanitarian.delete
│
└── admin
    ├── admin.access
    └── admin.audit_logs
```

### Role-Permission Matrix

```
┌─────────────────────┬──────────┬───────┬────────┬────────┬──────┬───────┐
│ Permission          │ SuperAdmin│ Admin │ Editor │ Member │ User │ Guest │
├─────────────────────┼──────────┼───────┼────────┼────────┼──────┼───────┤
│ admin.access        │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ admin.audit_logs    │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ users.view          │    ✅    │  ✅   │   ✅   │   ✅   │  ✅  │  ✅│
│ users.create        │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ users.update        │    ✅    │  ✅   │   Own│   Own   │ Own  │  ❌│
│ users.delete        │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ users.manage_roles  │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ documents.view      │    ✅    │  ✅   │   ✅   │   ✅   │  ✅  │  ✅│
│ documents.view_restr│    ✅    │  ✅   │   ✅   │   ✅   │  ❌  │  ❌│
│ documents.create    │    ✅    │  ✅   │   ✅   │   ❌   │  ❌  │  ❌│
│ documents.update    │    ✅    │  ✅   │   ✅   │   ❌   │  ❌  │  ❌│
│ documents.delete    │    ✅    │  ✅   │   ✅   │   ❌   │  ❌  │  ❌│
│ documents.manage_cat│    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ settings.view       │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ settings.update     │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ settings.payment    │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
│ humanitarian.view   │    ✅    │  ✅   │   ✅   │   ✅   │  ✅  │  ✅│
│ humanitarian.create │    ✅    │  ✅   │   ✅   │   ❌   │  ❌  │  ❌│
│ humanitarian.update │    ✅    │  ✅   │   ✅   │   ❌   │  ❌  │  ❌│
│ humanitarian.delete │    ✅    │  ✅   │   ❌   │   ❌   │  ❌  │  ❌│
└─────────────────────┴──────────┴───────┴────────┴────────┴──────┴───────┘
```

---

## Permission Service

### Core Permission Check

```typescript
// src/lib/services/permission-service.ts

export class PermissionService {
  /**
   * Check if user has a specific permission
   * Combines role permissions with individual user permissions
   */
  static async hasPermission(
    userId: string,
    permission: string
  ): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true }
                }
              }
            }
          }
        },
        permissions: {
          include: { permission: true }
        }
      }
    })

    if (!user || user.status !== UserStatus.ACTIVE) {
      return false
    }

    // Check individual user permissions first (overrides)
    const userPerm = user.permissions.find(
      up => up.permission.slug === permission
    )
    if (userPerm) {
      return userPerm.granted
    }

    // Check role permissions
    for (const userRole of user.roles) {
      const hasPermission = userRole.role.permissions.some(
        rp => rp.permission.slug === permission
      )
      if (hasPermission) {
        return true
      }
    }

    return false
  }

  /**
   * Check multiple permissions (any match)
   */
  static async hasAnyPermission(
    userId: string,
    permissions: string[]
  ): Promise<boolean> {
    for (const permission of permissions) {
      if (await this.hasPermission(userId, permission)) {
        return true
      }
    }
    return false
  }

  /**
   * Check multiple permissions (all must match)
   */
  static async hasAllPermissions(
    userId: string,
    permissions: string[]
  ): Promise<boolean> {
    for (const permission of permissions) {
      if (!(await this.hasPermission(userId, permission))) {
        return false
      }
    }
    return true
  }

  /**
   * Get all permissions for a user
   */
  static async getUserPermissions(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true }
                }
              }
            }
          }
        },
        permissions: {
          include: { permission: true }
        }
      }
    })

    if (!user) return []

    const permissions = new Set<string>()

    // Add role permissions
    for (const userRole of user.roles) {
      for (const rp of userRole.role.permissions) {
        permissions.add(rp.permission.slug)
      }
    }

    // Apply individual overrides
    for (const up of user.permissions) {
      if (up.granted) {
        permissions.add(up.permission.slug)
      } else {
        permissions.delete(up.permission.slug)
      }
    }

    return Array.from(permissions)
  }
}
```

---

## Middleware & Guards

### API Route Protection

```typescript
// src/lib/middleware/auth.ts

import { getServerSession } from 'next-auth'
import { PermissionService } from '@/lib/services/permission-service'

export function withAuth(handler: NextApiHandler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const session = await getServerSession(req, res, authOptions)

    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    // Add user to request
    req.user = session.user
    return handler(req, res)
  }
}

export function withPermission(permission: string) {
  return function (handler: NextApiHandler) {
    return withAuth(async (req, res) => {
      const hasPermission = await PermissionService.hasPermission(
        req.user.id,
        permission
      )

      if (!hasPermission) {
        // Log unauthorized access attempt
        await AuditService.log({
          userId: req.user.id,
          action: 'unauthorized_access',
          details: { permission, path: req.url }
        })

        return res.status(403).json({ error: 'Forbidden' })
      }

      return handler(req, res)
    })
  }
}
```

### Usage in API Routes

```typescript
// src/app/api/admin/users/route.ts

import { withPermission } from '@/lib/middleware/auth'

// Only admins can list all users
export const GET = withPermission('users.view')(async (req) => {
  const users = await prisma.user.findMany()
  return Response.json(users)
})

// Only admins can create users
export const POST = withPermission('users.create')(async (req) => {
  const data = await req.json()
  const user = await prisma.user.create({ data })
  return Response.json(user)
})
```

---

## Admin Interface

### User Management

```
┌─────────────────────────────────────────────────────────────────┐
│  USER MANAGEMENT                              [+ Add User]       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Filters: [All Status ▼] [All Roles ▼] [Search...        ]│
│                                                                  │
│  ┌──────┬─────────────┬──────────────┬─────────┬────────┬──────┐│
│  │ User │ Email       │ Roles        │ Status  │ Last   │ Acts ││
│  ├──────┼─────────────┼──────────────┼─────────┼────────┼──────┤│
│  │ JD   │ john@...    │ Admin, Editor│ Active  │ 2h ago │ ⋮││
│  │ SM   │ sarah@...   │ Member       │ Active  │ 1d ago │ ⋮    ││
│  │ MK   │ mike@...    │ User         │ Pending │ -      │ ⋮    ││
│  └──────┴─────────────┴──────────────┴─────────┴────────┴──────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Role Management

```
┌─────────────────────────────────────────────────────────────────┐
│  ROLES & PERMISSIONS                             [+ Add Role]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ROLES            │ PERMISSIONS                               ││
│  ├──────────────────┼───────────────────────────────────────────┤│
│  │ ▸ Super Admin    │ ☑ admin.access                            ││
│  │   Admin (5)      │ ☑ admin.audit_logs                        ││
│  │   Editor (3)     │ ☑ users.view                              ││
│  │   Member (12)    │ ☑ users.create                            ││
│  │   User (45)      │ ☑ users.update                            ││
│  │                  │ ☑ users.delete                            ││
│  │                  │ ☑ users.manage_roles                      ││
│  │                  │ ─────────────────────────                 ││
│  │                  │ DOCUMENTS                                 ││
│  │                  │ ☑ documents.view                          ││
│  │                  │ ☑ documents.view_restricted               ││
│  │                  │ ☑ documents.create                        ││
│  │                  │ ☑ documents.update                        ││
│  │                  │ ☑ documents.delete                        ││
│  └──────────────────┴───────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### User Permissions Override

```
┌─────────────────────────────────────────────────────────────────┐
│  USER: john.doe@example.com                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Current Roles: Admin, Editor                                   │
│                                                                  │
│  INDIVIDUAL PERMISSION OVERRIDES                                │
│  ─────────────────────────────────────────────                  │
│                                                                  │
│  Permission                        │ Inherited │ Override        │
│  ──────────────────────────────────┼───────────┼────────────────│
│  documents.delete                  │ ✅ Yes    │ ○ None ● Deny   │
│  settings.update                   │ ✅ Yes    │ ● None ○ Grant  │
│  users.delete                      │ ❌ No     │ ● None ○ Grant  │
│                                                                  │
│  [Save Changes]                                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Security Features

### Session Management

```typescript
// src/lib/services/session-service.ts

export class SessionService {
  static async validateSession(sessionToken: string) {
    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: { user: true }
    })

    if (!session) return null

    // Check session expiry
    if (session.expires < new Date()) {
      await prisma.session.delete({ where: { id: session.id } })
      return null
    }

    // Check user status
    if (session.user.status !== UserStatus.ACTIVE) {
      return null
    }

    // Update last activity
    await prisma.session.update({
      where: { id: session.id },
      data: { lastActivity: new Date() }
    })

    return session
  }

  static async terminateAllSessions(userId: string) {
    await prisma.session.deleteMany({
      where: { userId }
    })
  }
}
```

### Rate Limiting

```typescript
// src/lib/middleware/rate-limit.ts

const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'auth',
  points: 5,// 5 attempts
  duration: 60,// per 60 seconds
  blockDuration: 900,// block for 15 minutes
})

export async function rateLimitAuth(identifier: string) {
  try {
    await rateLimiter.consume(identifier)
    return { success: true }
  } catch (error) {
    return {
      success: false,
      retryAfter: error.msBeforeNext / 1000
    }
  }
}
```

### Audit Logging

```typescript
// src/lib/services/audit-service.ts

export class AuditService {
  static async log({
    userId,
    action,
    entity,
    entityId,
    details,
    req
  }: {
    userId?: string
    action: string
    entity?: string
    entityId?: string
    details?: any
    req?: NextApiRequest
  }) {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details,
        ipAddress: req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress,
        userAgent: req?.headers['user-agent']
      }
    })
  }
}
```

---

## Tasks

### Phase 1: Database Setup
- [x] Create Prisma schema for all auth/RBAC models
- [x] Run migration
- [x] Seed default roles and permissions
- [x] Create super admin user

### Phase 2: Authentication
- [x] Implement NextAuth.js configuration
- [x] Create login/register pages
- [ ] Add email verification flow
- [x] Implement password reset
- [ ] Add 2FA support (optional)

### Phase 3: Permission System
- [ ] Create PermissionService
- [x] Implement permission middleware (basic session check)
- [ ] Create React hooks for permissions
- [ ] Add permission checking components

### Phase 4: Admin Interface
- [x] Create admin dashboard layout with sidebar
- [ ] Create user management pages
- [ ] Create role management pages
- [ ] Create permission override UI
- [ ] Add audit log viewer

### Phase 5: Security Hardening
- [ ] Implement rate limiting
- [ ] Add session management
- [ ] Set up audit logging
- [ ] Configure CSP headers

---

## Related Specs

- Document Management System
- Admin Dashboard
- Payment Integration (Stripe)
