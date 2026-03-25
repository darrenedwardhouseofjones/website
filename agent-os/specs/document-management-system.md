# Document Management System Specification

## Overview

A comprehensive document management system (DMS) that allows admins to upload, categorize, and display documents across the New World Alliances platform. The system uses dynamic page generation based on document categories, with a hybrid navigation approach (header dropdown + page sidebar).

---

## Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      DOCUMENT FLOW                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ADMIN                    DATABASE                 FRONTEND      │
│  ─────                    ────────                 ────────      │
│                                                                  │
│  Upload Document ───────► Prisma ───────────────► Dynamic Page  │
│  Select Category          DocumentCategory        /resources/[slug]│
│  Set Access Level         Document                │
│                           DocumentTag             Sidebar Nav    │
│                                                          │       │
│                                                          ▼       │
│                                                   Document List  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// DOCUMENT CATEGORIES
// ============================================
model DocumentCategory {
  id          String      @id @default(cuid())
  name        String      @unique// Display name: "Ordinances"
  slug        String      @unique// URL slug: "ordinances"
  description String?     // Short description
  icon        String?     // Lucide icon name: "Scroll"
  color       String?     // Hex color: "#3B82F6"
  sortOrder   Int         @default(0)
  isActive    Boolean     @default(true)
  showInNav   Boolean     @default(true)// Show in navigation

  documents   Document[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@map("document_categories")
}

// ============================================
// DOCUMENTS
// ============================================
model Document {
  id            String    @id @default(cuid())
  title         String
  slug          String    @unique
  description   String?   @db.Text

  // File information
  fileName      String    // Original: "foundational-ordinance.pdf"
  filePath      String    // MinIO path: "documents/2024/abc123.pdf"
  fileType      String    // MIME type: "application/pdf"
  fileSize      Int       // Bytes

  // Preview
  thumbnailPath String?   // Generated preview image

  // Categorization
  categoryId    String
  category      DocumentCategory @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  tags          DocumentTagRelation[]

  // Access Control
  accessLevel   AccessLevel @default(PUBLIC)

  // Metadata
  author        String?
  version       String?
  publishedAt   DateTime?// When document was published
  expiresAt     DateTime?// Optional expiration date

  // Stats
  downloadCount Int       @default(0)
  viewCount     Int       @default(0)

  // Status
  isActive      Boolean   @default(true)
  isFeatured    Boolean   @default(false)

  // Audit
  createdBy     String?   // User ID
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@map("documents")
}

// ============================================
// DOCUMENT TAGS
// ============================================
model DocumentTag {
  id          String    @id @default(cuid())
  name        String    @unique
  slug        String    @unique
  documents   DocumentTagRelation[]

  @@map("document_tags")
}

// ============================================
// DOCUMENT-TAG RELATION (Many-to-Many)
// ============================================
model DocumentTagRelation {
  documentId String
  tagId      String

  document   Document @relation(fields: [documentId], references: [id], onDelete: Cascade)
  tag        DocumentTag @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([documentId, tagId])
  @@map("document_tag_relations")
}

// ============================================
// ACCESS LEVEL ENUM
// ============================================
enum AccessLevel {
  PUBLIC// Anyone can view/download
  REGISTERED// Must be logged in
  MEMBER// Paid members only
  ADMIN// Admin only (internal)
}
```

---

## Document Categories (Initial Seed)

| Category | Slug | Icon | Color | Description |
|----------|------|------|-------|-------------|
| Ordinances | `ordinances` | Scroll | `#3B82F6` | Foundational legal documents |
| Charge Sheets | `charge-sheets` | FileWarning | `#EF4444` | Formal charges and lawful remedy |
| UN Relationship | `un-relationship` | Globe | `#10B981` | UN structures and international law |
| Sovereignty | `sovereignty` | Shield | `#8B5CF6` | Sovereignty and governance documents |
| Newsletters | `newsletters` | Mail | `#F59E0B` | Updates and insights |
| Tacit Agreements | `tacit-agreements` | FileCheck | `#06B6D4` | Lawful protection documents |
| Reforming Humanity | `reforming-humanity` | RefreshCw | `#EC4899` | Systemic reform reflections |
| Organization | `organization` | Building | `#6B7280` | Internal organization documents |
| Help & Support | `help-support` | HelpCircle | `#84CC16` | User guides and help files |

---

## Navigation Architecture

### Header Navigation

```
┌─────────────────────────────────────────────────────────────────┐
│  LOGO     Home   About   Resources ▼   News   Contact   Login  │
│                               │                                  │
│                               ▼                                  │
│                    ┌─────────────────────┐                       │
│                    │ 📜 Ordinances       │                       │
│                    │ ⚠️Charge Sheets     │                       │
│                    │ 🌐 UN Relationship  │                       │
│                    │ 🛡️ Sovereignty      │                       │
│                    │ 📧 Newsletters      │                       │
│                    │ ✅ Tacit Agreements │                       │
│                    │ 🔄 Reforming Humanity│                      │
│                    │─────────────────────│                       │
│                    │ ❓ Help & Support   │                       │
│                    └─────────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

### Dropdown Component

```tsx
// src/components/navigation/ResourcesDropdown.tsx

const ResourcesDropdown = async () => {
  const categories = await prisma.documentCategory.findMany({
    where: {
      isActive: true,
      showInNav: true
    },
    orderBy: { sortOrder: 'asc' }
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Resources</DropdownMenuTrigger>
      <DropdownMenuContent>
        {categories.map((category) => (
          <DropdownMenuItem key={category.id}>
            <Link href={`/resources/${category.slug}`}>
              <Icon name={category.icon} style={{ color: category.color }} />
              {category.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

---

### Page Layout with Sidebar

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER                                                          │
│  Home > Resources > Ordinances(breadcrumb)          │
├─────────────────────────────────────────────────────────────────┤
│          │                                                       │
│ SIDEBAR  │                    MAIN CONTENT                       │
│ 240px    │                                                       │
│          │     ┌─────────────────────────────────────────────┐  │
│ ──────── │     │  📜 Ordinances                                │  │
│ RESOURCES│     │                                               │  │
│          │     │  Foundational legal documents for the NWA    │  │
│ ▸ Ordinanc│     │  framework. Browse and download below.      │  │
│   Charge S│     │                                               │  │
│   UN Relat│     ├─────────────────────────────────────────────┤  │
│   Sovereig│     │  FILTERS                    SORT BY: Date ▼  │  │
│   Newslett│     │  [All Access ▼]             [Grid | List]    │  │
│   Tacit Agr│    ├─────────────────────────────────────────────┤  │
│   Reforming│    │                                               │  │
│          │     │  ┌─────────┐ ┌─────────┐ ┌─────────┐        │  │
│ ──────── │     │  │ 📄      │ │ 📄      │ │ 📄      │        │  │
│ SUPPORT  │     │  │ Foundati│ │ New Farm│ │ Ordinan│        │  │
│          │     │  │ onal Ord│ │ ers Ord │ │ ce 2023 │        │  │
│ ▸ Help    │     │  │ inance  │ │ inance  │ │         │        │  │
│          │     │  │ PDF•2.1M│ │ PDF•1.4M│ │ PDF•890K│        │  │
│          │     │  │         │ │         │ │         │        │  │
│          │     │  │ [View]  │ │ [View]  │ │ [View]  │        │  │
│          │     │  └─────────┘ └─────────┘ └─────────┘        │  │
│          │     │                                               │  │
└──────────┴─────┴─────────────────────────────────────────────┴──┘
```

### Sidebar Component

```tsx
// src/components/documents/DocumentSidebar.tsx

const DocumentSidebar = async ({ currentSlug }: { currentSlug?: string }) => {
  const categories = await prisma.documentCategory.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { documents: { where: { isActive: true } } }
      }
    },
    orderBy: { sortOrder: 'asc' }
  })

  return (
    <aside className="w-60 shrink-0 border-r bg-muted/30">
      <nav className="p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
          Resources
        </h3>
        <ul className="space-y-1">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/resources/${category.slug}`}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm",
                  currentSlug === category.slug
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <Icon name={category.icon} className="h-4 w-4" />
                <span>{category.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {category._count.documents}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
```

---

## Routing Structure

### File-Based Routes

```
src/app/
├── (resources)/                    # Route group for resources
│   ├── layout.tsx                  # Shared layout with sidebar
│   ├── page.tsx                    # /resources - All documents
│   └── [slug]/
│       └── page.tsx                # /resources/[slug] - Category page
│
├── admin/
│   └── documents/
│       ├── page.tsx                # Document dashboard
│       ├── categories/
│       │   ├── page.tsx            # Category list
│       │   ├── new/page.tsx        # Create category
│       │   └── [id]/edit/page.tsx  # Edit category
│       └── manage/
│           ├── page.tsx            # All documents
│           ├── new/page.tsx        # Upload document
│           └── [id]/edit/page.tsx  # Edit document
```

### Layout with Sidebar

```tsx
// src/app/(resources)/layout.tsx

export default function ResourcesLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: { slug?: string }
}) {
  return (
    <div className="flex min-h-screen">
      <DocumentSidebar currentSlug={params.slug} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
```

### Dynamic Category Page

```tsx
// src/app/(resources)/[slug]/page.tsx

export async function generateStaticParams() {
  const categories = await prisma.documentCategory.findMany({
    where: { isActive: true },
    select: { slug: true }
  })

  return categories.map((cat) => ({ slug: cat.slug }))
}

export default async function CategoryPage({
  params
}: {
  params: { slug: string }
}) {
  const category = await prisma.documentCategory.findUnique({
    where: { slug: params.slug },
    include: {
      documents: {
        where: {
          isActive: true,
          accessLevel: { in: [AccessLevel.PUBLIC] } // Check user access
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  if (!category) {
    notFound()
  }

  return (
    <div>
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: category.name }
        ]}
      />

      <CategoryHeader category={category} />
      <DocumentFilters />
      <DocumentGrid documents={category.documents} />
    </div>
  )
}
```

---

## Admin Interface

### Admin Navigation

```
/admin/documents
├── Dashboard         → Overview stats, recent uploads
├── Categories        → CRUD for document categories
├── Documents         → CRUD for documents (upload, edit, delete)
└── Settings          → DMS configuration
```

### Category Management

```
┌─────────────────────────────────────────────────────────────────┐
│  DOCUMENT CATEGORIES                              [+ New Category]│
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────┬──────────────┬──────────────┬───────┬────────┬──────┐  │
│  │ Ord │ Name         │ Slug         │ Docs  │ Status │ Acts │  │
│  ├─────┼──────────────┼──────────────┼───────┼────────┼──────┤  │
│  │📜│ Ordinances   │ ordinances   │ 5     │ Active │ ⋮│  │
│  │ ⚠️  │ Charge Sheets│ charge-sheets│ 3     │ Active │ ⋮    │  │
│  │ 🌐  │ UN Relations │ un-relation │ 2     │ Active │ ⋮    │  │
│  │ 🛡️  │ Sovereignty  │ sovereignty  │ 4     │ Active │ ⋮    │  │
│  │ 📧  │ Newsletters  │ newsletters  │ 12    │ Active │ ⋮    │  │
│  └─────┴──────────────┴──────────────┴───────┴────────┴──────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Document Upload Form

```
┌─────────────────────────────────────────────────────────────────┐
│  UPLOAD DOCUMENT                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Foundational Ordinance 2024                               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Category *                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Ordinances▼                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Description                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Core legal foundation for the NWA framework...            │   │
│  │                                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  File *                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  [Drag & Drop or Click to Upload]                         │   │
│  │  PDF, DOC, DOCX (Max 50MB)                                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Tags                                                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [legal] [foundation] [2024] [+ Add]                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Access Level                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ ● Public  ○ Registered  ○ Member  ○ Admin                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Options                                                         │
│  [ ] Featured Document                                           │
│  [ ] Publish immediately (or select date)                        │
│                                                                  │
│  [Cancel]                              [Upload Document]         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## File Storage (MinIO)

### Storage Structure

```
minio-bucket/
├── documents/
│   ├── 2024/
│   │   ├── 03/
│   │   │   ├── abc123-foundational-ordinance.pdf
│   │   │   ├── def456-charge-sheet.pdf
│   │   │   └── ...
│   │   └── ...
│   └── thumbnails/
│       ├── abc123-preview.webp
│       └── def456-preview.webp
```

### Upload Service

```typescript
// src/lib/services/document-upload.ts

export async function uploadDocument(
  file: File,
  category: string,
  metadata: DocumentMetadata
): Promise<UploadResult> {
  // 1. Validate file
  validateFile(file)

  // 2. Generate unique filename
  const key = generateStorageKey(file, category)

  // 3. Upload to MinIO
  await minioClient.putObject(bucket, key, file.buffer, {
    'Content-Type': file.type,
    'x-amz-meta-category': category,
    'x-amz-meta-uploaded-by': metadata.userId
  })

  // 4. Generate thumbnail (for PDFs)
  const thumbnail = await generatePdfThumbnail(file)

  // 5. Create database record
  const document = await prisma.document.create({
    data: {
      title: metadata.title,
      slug: generateSlug(metadata.title),
      fileName: file.name,
      filePath: key,
      fileType: file.type,
      fileSize: file.size,
      thumbnailPath: thumbnail,
      categoryId: category,
      ...metadata
    }
  })

  return { success: true, document }
}
```

---

## Access Control

### Access Level Logic

```typescript
// src/lib/services/document-access.ts

export async function checkDocumentAccess(
  document: Document,
  user: User | null
): Promise<boolean> {
  switch (document.accessLevel) {
    case AccessLevel.PUBLIC:
      return true

    case AccessLevel.REGISTERED:
      return user !== null

    case AccessLevel.MEMBER:
      return user?.membershipStatus === 'ACTIVE'

    case AccessLevel.ADMIN:
      return user?.role === 'ADMIN'

    default:
      return false
  }
}
```

### Frontend Access Check

```tsx
// src/components/documents/DocumentCard.tsx

const DocumentCard = ({ document }: { document: Document }) => {
  const { user } = useSession()
  const hasAccess = checkAccess(document.accessLevel, user)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{document.title}</CardTitle>
        <CardDescription>{document.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!hasAccess ? (
          <LockOverlay
            message="Login required to access this document"
          />
        ) : (
          <DocumentPreview document={document} />
        )}
      </CardContent>
      <CardFooter>
        {hasAccess ? (
          <Button>Download</Button>
        ) : (
          <Button variant="outline">Login to Access</Button>
        )}
      </CardFooter>
    </Card>
  )
}
```

---

## API Endpoints

### Document API Routes

```
GET    /api/documents                    → List all documents (with filters)
GET    /api/documents/[id]               → Get single document
POST   /api/documents                    → Upload new document (admin)
PUT    /api/documents/[id]               → Update document (admin)
DELETE /api/documents/[id]               → Delete document (admin)
GET    /api/documents/[id]/download      → Download file (with access check)

GET    /api/documents/categories         → List all categories
POST   /api/documents/categories         → Create category (admin)
PUT    /api/documents/categories/[id]    → Update category (admin)
DELETE /api/documents/categories/[id]    → Delete category (admin)
```

---

## Tasks

### Phase 1: Database & Foundation
- [x] Create Prisma schema for resource models
- [x] Run migration (db push)
- [x] Create seed data for initial categories
- [x] Set up MinIO connection for file storage

### Phase 2: Admin Interface
- [x] Create admin resource categories CRUD
- [x] Create admin resources CRUD (upload, edit, delete)
- [x] Implement file upload with MinIO
- [x] Add document preview generation (thumbnails)

### Phase 3: Frontend Display
- [x] Create resources layout with sidebar
- [x] Create dynamic category pages
- [x] Create resource card/grid components
- [x] Implement resource download functionality (masked links)

### Phase 4: Navigation
- [x] Create Resources dropdown in header
- [x] Create ResourceSidebar component
- [x] Add breadcrumb navigation
- [x] Mobile responsive navigation

### Phase 5: Access Control
- [x] Implement access level checking
- [x] Add login prompts for restricted resources
- [x] Track download/view counts

---

## Questions / Decisions Needed

1. **Max file size** - Set to 100MB
2. **Allowed file types** - PDF, DOC, DOCX, TXT, MD, images, videos, audio
3. **Version control** - Track document versions or replace?
4. ~~**Search** - Full-text search across documents?~~ ✅ Implemented with PostgreSQL tsvector
5. **Expiration** - Auto-unpublish expired documents?

---

## Related Specs

- User Authentication & Authorization
- Admin Dashboard
- File Storage (MinIO)
