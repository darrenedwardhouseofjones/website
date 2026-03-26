# Portal Integration - Peace Ambassador Registration

## Overview

Integration between the New World Alliances website and the NWAAlliance portal for Peace Ambassador registration. Users register and pay on the website, then their data is sent to the portal which creates the user and returns a Peace Ambassador number.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              WEBSITE                                         │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────────────────────┐  │
│  │ Register│───▶│  Pay    │───▶│ Webhook │───▶│ Portal Client Service   │  │
│  │  Form   │    │ (Stripe)│    │ Confirmed│   │ (HMAC signed request)   │  │
│  └─────────┘    └─────────┘    └─────────┘    └───────────┬─────────────┘  │
│                                                            │                │
│                                                            ▼                │
│                                              ┌─────────────────────────┐   │
│                                              │ Update Record:          │   │
│                                              │ - firstName             │   │
│                                              │ - lastName              │   │
│                                              │ - email (ENCRYPTED)     │   │
│                                              │ - peaceAmbassadorNumber │   │
│                                              │ - portalUserId          │   │
│                                              └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                                            │
                                                            ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PORTAL                                          │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────────────┐ │
│  │ /api/register   │───▶│ Auto-Approve    │───▶│ CardNumberGenerator     │ │
│  │ (HMAC verified) │    │ (trusted server)│    │ (PAMB-2026-XXXXXX)      │ │
│  └─────────────────┘    └─────────────────┘    └─────────────────────────┘ │
│                                                            │                │
│                                                            ▼                │
│                                              ┌─────────────────────────┐   │
│                                              │ Response:               │   │
│                                              │ - userId                │   │
│                                              │ - peaceAmbassadorNumber │   │
│                                              │ - status: approved      │   │
│                                              └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Step 1: User Registers on Website
- User fills out registration form
- **NEW: Check for duplicates BEFORE payment**
  - Check local database for existing email
  - Check portal for existing email (via `/api/check-duplicate`)
  - If duplicate found: Show "You're already registered! Your PA# is XXX"
  - If no duplicate: Proceed to payment
- Website saves to `AmbassadorProfile`:
  - `firstName`
  - `lastName`
  - `email`
  - `dateOfBirth`
  - `country`
  - `photoPath` / `photoBase64`
- `peaceAmbassadorNumber` = **NULL**
- `portalSyncStatus` = "pending"

### Step 2: User Pays on Website
- Stripe/PayPal processes payment
- Webhook sent to website server
- Payment status updated to "COMPLETED"

### Step 3: Website Calls Portal API
- Triggered by payment webhook
- Sends user data to portal with HMAC-SHA256 signature
- Portal validates signature, IP whitelist, rate limit

### Step 4: Portal Creates User
- Auto-approves (trusted server)
- Creates `User` record
- Creates `UserProfile` record
- Generates Peace Ambassador number via `CardNumberGenerator`
- Format: `{PREFIX}-{YEAR}-{6-digit-random}` (e.g., `PAMB-2026-032932`)
- Prefix comes from `UserCardType.prefix` field (configurable)

### Step 5: Portal Returns Response
```json
{
  "success": true,
  "userId": "clm1234567890",
  "peaceAmbassadorNumber": "PAMB-2026-032932",
  "applicationId": "clm9876543210",
  "status": "approved"
}
```

### Step 6: Website Updates Record
- Saves `peaceAmbassadorNumber` from portal
- Saves `portalUserId` from portal
- Updates `portalSyncStatus` = "synced"
- Sets `portalSyncedAt` = now()
- Encrypts email before storing

### Step 7: Website Sends Confirmation Email
- Email includes Peace Ambassador number
- Template: Peace Ambassador welcome email

---

## Database Schema

### Website - AmbassadorProfile (Updates)

```prisma
model AmbassadorProfile {
  id                      String   @id @default(cuid())
  registrationId          String?

  // User data (collected at registration)
  firstName               String
  lastName                String
  email                   String   @unique  // Stored encrypted
  emailIv                 String?           // Encryption IV
  emailAuthTag            String?           // Encryption auth tag
  dateOfBirth             DateTime
  country                 String
  photoPath               String?
  photoBase64             String?   @db.Text  // Temporary, sent to portal

  // Portal data (populated AFTER portal responds)
  peaceAmbassadorNumber   String?   @unique  // NULL until portal returns it
  portalUserId            String?            // NULL until portal returns it
  portalSyncedAt          DateTime?          // NULL until portal responds
  portalSyncStatus        String?  @default("pending")  // pending | syncing | synced | failed
  portalSyncError         String?   @db.Text
  portalSyncRetries       Int       @default(0)

  // Existing fields
  isVerified              Boolean   @default(false)
  status                  AmbassadorStatus @default(ACTIVE)
  isHardship              Boolean   @default(false)
  hardshipApplicationId   String?

  createdAt               DateTime  @default(now())
  updatedAt               DateTime  @updatedAt

  @@map("ambassador_profiles")
}
```

---

## Portal API Specification

### Endpoint
```
POST /api/register
```

### Headers
```http
Authorization: Bearer <apiKey>
X-Signature: <HMAC-SHA256(secretKey, timestamp + "." + body)>
X-Timestamp: <unix_timestamp_seconds>
Content-Type: application/json
```

### Request Body
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-15",
  "country": {
    "id": "us"
  },
  "photoBase64": "data:image/jpeg;base64,/9j/4AAQ...",
  "email": "john.doe@example.com",
  "autoApprove": true
}
```

### Success Response (201)
```json
{
  "success": true,
  "userId": "clm1234567890",
  "peaceAmbassadorNumber": "PAMB-2026-032932",
  "applicationId": "clm9876543210",
  "status": "approved"
}
```

### Error Responses

**400 - Validation Error**
```json
{
  "success": false,
  "errors": {
    "firstName": "First name is required"
  }
}
```

**401 - Authentication Error**
```json
{
  "success": false,
  "error": "Invalid signature",
  "errorType": "INVALID_SIGNATURE"
}
```

**403 - IP Not Allowed**
```json
{
  "success": false,
  "error": "IP address not allowed"
}
```

**429 - Rate Limited**
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 60
}
```

---

## Security

### HMAC-SHA256 Signing
```
signing_string = timestamp + "." + json_body
signature = HMAC-SHA256(secretKey, signing_string)
```

### IP Whitelist
- Website server IP must be whitelisted in portal
- Supports CIDR notation (e.g., `192.168.1.0/24`)

### Rate Limiting
- Default: 100 requests per hour per API key
- Configurable per remote server

### Email Encryption (Website)
- Algorithm: AES-256-GCM
- Key stored in environment variable
- IV and auth tag stored with encrypted email

---

## Environment Variables

### Website
```env
# Portal API Configuration
PORTAL_API_URL=https://portal.nwa.com
PORTAL_API_KEY=nwa_prod_xxx...
PORTAL_SECRET_KEY=sk_live_xxx...

# Email Encryption
EMAIL_ENCRYPTION_KEY=<32-byte hex string>
```

### Portal
```env
# Remote Server Configuration (in database)
# - Website server IP in whitelist
# - API key and secret key generated
# - Rate limits configured
```

---

## Services to Implement

### Website

#### 1. Portal Client Service
**File:** `src/lib/services/portal-client-service.ts`
- Generate HMAC-SHA256 signatures
- Send registration requests to portal
- Handle responses and errors
- Retry logic with exponential backoff

#### 2. Email Encryption Service
**File:** `src/lib/services/email-encryption-service.ts`
- Encrypt email addresses (AES-256-GCM)
- Decrypt email addresses
- Key management

#### 3. Portal Sync Service
**File:** `src/lib/services/portal-sync-service.ts`
- Queue failed syncs for retry
- Background job for retry processing
- Status tracking

### Portal

#### 1. Modify Register API
**File:** `src/app/api/register/route.ts`
- Detect trusted server (auto-approve flag)
- Create user immediately
- Generate PA card number
- Return PA number in response

---

## Error Handling

### Portal Unavailable
1. Mark `portalSyncStatus` = "failed"
2. Store error in `portalSyncError`
3. Increment `portalSyncRetries`
4. Queue for background retry
5. Alert admin if retries exhausted

### Partial Failures

| Scenario | Action |
|----------|--------|
| Payment OK, portal fails | Queue retry, alert admin |
| Payment OK, email fails | Log error, retry separately |
| Portal returns error | Log error, show in admin |

---

## Tasks

### Phase 1: Portal Changes
- [x] 1.1 Add `autoApproveUsers` field to `RemoteServer` model
- [x] 1.2 Modify `/api/register` to support auto-approve for trusted servers
- [x] 1.3 Integrate `CardNumberGenerator` to generate PA number
- [x] 1.4 Return `peaceAmbassadorNumber` in response
- [x] 1.5 Add duplicate detection to auto-approve flow (returns existing user's PA number)
- [ ] 1.6 Test portal API directly

### Phase 2: Website Database
- [x] 2.1 Add portal fields to `AmbassadorProfile` model
- [x] 2.2 Run migration
- [x] 2.3 Add environment variables to `.env`

### Phase 3: Website Services
- [x] 3.1 Create `PortalClientService` with HMAC signing
- [x] 3.2 Create `EmailEncryptionService`
- [x] 3.3 Create `PortalSyncService` with retry logic

### Phase 4: Webhook Integration
- [x] 4.1 Modify Stripe webhook to call portal after payment
- [x] 4.2 ~~Modify PayPal webhook to call portal after payment~~ (N/A - ambassador registration uses Stripe only)
- [x] 4.3 Update `AmbassadorProfile` with portal response (handled in PortalSyncService)
- [x] 4.4 Encrypt email before saving (handled in PortalSyncService)

### Phase 5: Email & Notifications
- [x] 5.1 Update confirmation email template with PA number
- [x] 5.2 Send email only after portal sync successful

### Phase 6: Admin Dashboard
- [x] 6.1 Show portal sync status in registrations list
- [x] 6.2 Add manual retry button for failed syncs
- [x] 6.3 Display PA number column

### Phase 7: Testing
- [x] 7.1 Test registration → payment → portal flow (use /admin/ambassadors/test-sync)
  - ✅ User created with auto-approve
  - ✅ PA number generated: `PAMB-2026-855432`
  - ✅ Card queued for PDF generation
- [x] 7.2 Add duplicate detection to auto-approve (returns existing user's PA number)
- [x] 7.3 Add pre-payment duplicate check on website
  - ✅ Created `/api/check-duplicate` endpoint on portal
  - ✅ Added `checkPortalDuplicate()` function to website client
  - ✅ Updated registration API to check portal before payment
- [ ] 7.4 Test portal unavailable scenario
- [ ] 7.5 Test retry logic
- [ ] 7.6 Test email encryption/decryption
- [ ] 7.7 Test duplicate detection flow (same user twice)
- [ ] 7.8 Add frontend real-time email validation

### Test Results (March 26, 2026)
```
Peace Ambassador Number: PAMB-2026-855432
Portal User ID: cmn6x36yv000tapppiovgjnhe
Status: approved
Card Generated: true
```

### Portal Configuration Required
- Remote server with auto-approve enabled
- Peace Ambassador position created
- Card type with DIPLOMATIC category linked to position
- Active template for card type
- IP whitelist configured

---

## Notes

- Peace Ambassador card prefix (`PAMB`) is configurable in portal database
- Only PA cards for now, but system supports other card types (GAMB, PLEN, etc.)
- Email encryption uses AES-256-GCM for GDPR compliance
- Portal returns PA number immediately (no approval queue for trusted servers)

---

## Duplicate Detection Workflow

### How It Works

When a registration request comes from a trusted server (auto-approve enabled):

1. **Check for duplicates first** - Portal runs `DuplicateDetectionService.detectDuplicates()`
2. **100% confidence match found** - Returns existing user's PA number instead of creating duplicate
   - Exact email match
   - Exact personal email match
   - Normalized phone match
   - Normalized mobile match
3. **No exact match** - Proceeds to create new user with new PA number

### Response Examples

**New User Created (201):**
```json
{
  "success": true,
  "userId": "clm1234567890",
  "peaceAmbassadorNumber": "PAMB-2026-032932",
  "status": "approved",
  "duplicate": false
}
```

**Existing User Found (200):**
```json
{
  "success": true,
  "userId": "clm_existing123",
  "peaceAmbassadorNumber": "PAMB-2026-000001",
  "status": "approved",
  "duplicate": true,
  "duplicateField": "email",
  "duplicateMatchType": "exact",
  "message": "Existing user found - returning existing Peace Ambassador number"
}
```

### Why This Doesn't Hold Things Up

- **No admin review needed** - If 100% match, return existing PA number immediately
- **No investigation queue** - The system knows it's the same person
- **User gets their number right away** - Even if they accidentally register twice
- **Audit trail** - Application record is still created with duplicate flag for reporting
