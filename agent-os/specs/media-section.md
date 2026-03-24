# Media Section Specification

## Overview

A dedicated section for video content, articles, and podcasts. This section integrates with the document management system and uses the same navigation pattern (Resources dropdown + sidebar).

---

## Architecture

### Navigation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER                                                          │
│  Home | About | Resources ▼   News   Contact                        │
│                    ┌─────────────────────────────────┘                    │
│                               │ Media                                   │
│                               ├─ Videos                                 │
│                               ├─ Articles                               │
│                               ├─ Podcasts                               │
│                               └─ Help Files                              │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│  SIDEBAR                    │  MAIN CONTENT                        │
│  ────────────                │  ───────────────                       │
│  RESOURCES                  │                                       │
│  • Ordinances               │  [Selected Media Content]              │
│  • Charge Sheets             │                                       │
│  • UN Relationship           │  Video Player / Article View             │
│  • Sovereignty               │                                       │
│  • Newsletters               │                                       │
│  ────────────                │                                       │
│  MEDIA                     │                                       │
│  • Videos (active)           │                                       │
│  • Articles                │                                       │
│  • Podcasts                │                                       │
│  ────────────                │                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// MEDIA ITEMS
// ============================================
model MediaItem {
  id          String      @id @default(cuid())
  title       String
  slug        String      @unique
  description String?     @db.Text

  // Categorization
  type        MediaType
  categoryId  String?
  category    MediaCategory? @relation(fields: [categoryId], references: [id])

  // Content
  contentUrl  String?// YouTube, Vimeo, or hosted URL
  contentPath String?// Local file path (MinIO)
  thumbnailUrl String?
  duration    Int?// Duration in seconds (for video/audio)

  // Metadata
  author      String?
  source      String?// Original source
  publishedAt DateTime?

  // Display
  featured    Boolean    @default(false)
  sortOrder   Int         @default(0)
  isActive    Boolean    @default(true)

  // Stats
  viewCount   Int         @default(0)

  // Tags
  tags       MediaTagRelation[]

  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  @@index([type])
  @@index([categoryId])
  @@map("media_items")
}

// ============================================
// MEDIA CATEGORIES
// ============================================
model MediaCategory {
  id          String      @id @default(cuid())
  name        String
  slug        String      @unique
  description String?
  icon        String?
  color       String?

  // Settings
  showInNav   Boolean    @default(true)
  sortOrder   Int         @default(0)
  isActive    Boolean    @default(true)

  // Relations
  items       MediaItem[]

  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  @@map("media_categories")
}

// ============================================
// MEDIA TAGS
// ============================================
model MediaTag {
  id          String      @id @default(cuid())
  name        String      @unique
  slug        String      @unique

  items       MediaTagRelation[]

  @@map("media_tags")
}

// ============================================
// MEDIA-TAG RELATION
// ============================================
model MediaTagRelation {
  mediaId String
  tagId  String

  media       MediaItem @relation(fields: [mediaId], references: [id], onDelete: Cascade)
  tag        MediaTag @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([mediaId, tagId])
  @@map("media_tag_relations")
}

// ============================================
// MEDIA TYPE ENUM
// ============================================
enum MediaType {
  VIDEO// YouTube, Vimeo, hosted
  ARTICLE// Blog posts, written content
  PODCAST// Audio content
  DOCUMENT// PDF embeds
  EXTERNAL// External link
}
```

---

## Default Categories

| Category | Slug | Types | Description |
|----------|------|-------|-------------|
| Videos | `videos` | VIDEO | Video content (Sir Larry discussions, etc.) |
| Articles | `articles` | ARTICLE | Written articles and blog posts |
| Podcasts | `podcasts` | PODCAST | Audio content |
| Help | `help` | VIDEO, ARTICLE | Help and tutorial content |

---

## Media Sources

### Video Sources

| Source | Type | Description |
|--------|------|-------------|
| YouTube | Embedded | YouTube embed with privacy-enhanced mode |
| Vimeo | Embedded | Vimeo embed |
| Self-Hosted | File | MP4 files in MinIO |

### Article Storage

| Storage | Description |
|---------|-------------|
| Rich Text | Stored in database (content field) |
| Markdown | Converted from uploaded MD files |
| External | URL to external article |

---

## Frontend Components

### Media Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  MEDIA                                           [Filter] [View All]│
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  FEATURED                                                   │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ [Featured Video/Article - Large Card]               │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                  │
│  RECENT                                                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│  │ Video 1      │ │ Article 1   │ │ Video 2    │ │ Article 2   │ │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │
│                                                                  │
│  LOAD MORE                                                    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Video Player Component

```tsx
// src/components/media/VideoPlayer.tsx

interface VideoPlayerProps {
  media: MediaItem
  autoplay?: boolean
}

export function VideoPlayer({ media, autoplay = false }: VideoPlayerProps) {
  // YouTube embed
  if (media.contentUrl?.includes('youtube.com')) {
    return <YouTubeEmbed url={media.contentUrl} />
  }

  // Self-hosted video
  if (media.contentPath) {
    return (
      <video controls className="w-full rounded-lg">
        <source src={media.contentPath} type="video/mp4" />
      </video>
    )
  }

  // Default fallback
  return <div>Video not available</div>
}
```

### Article Card Component

```tsx
// src/components/media/ArticleCard.tsx

export function ArticleCard({ article }: { article: MediaItem }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <Badge>{article.category?.name}</Badge>
        <CardTitle>{article.title}</CardTitle>
        <CardDescription>{article.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          By {article.author} • {formatDate(article.publishedAt)}
        </p>
      </CardContent>
      <CardFooter>
        <Button variant="ghost" asChild>
          <Link href={`/media/${article.slug}`}>
            Read Article
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
```

---

## Admin Interface

### Media Management

```
┌─────────────────────────────────────────────────────────────────┐
│  MEDIA MANAGEMENT                              [+ Add Media]     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Filters: [All Types ▼] [All Categories ▼] [Search...           │
│                                                                  │
│  ┌────────┬──────────┬────────┬──────────┬─────────┬────────┐│
│  │ Type   │ Title    │ Category│ Status   │ Views   │ Actions ││
│  ├────────┼──────────┼────────┼──────────┼─────────┼────────┤│
│  │ Video  │ Sir Larry│ Videos  │ Active   │ 1,234   │ ⋮      ││
│  │ Video  │ Part 2   │ Videos  │ Active   │ 987     │ ⋮      ││
│  │ Article│ Who Are NWA│ Articles│ Featured │ 2,456   │ ⋮      ││
│  └────────┴──────────┴────────┴──────────┴─────────┴────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Add/Edit Media Form

```
┌─────────────────────────────────────────────────────────────────┐
│  ADD MEDIA                                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Type *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Video▼]                                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Sir Larry Himself - Part 1                               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Category                                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Videos▼                                                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Description                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ A recorded conversation exploring sovereignty, remedy...      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  VIDEO SOURCE                                                     │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Source *                                                       │
│  ● YouTube URL  ○ Upload Video                                │
│                                                                  │
│  YouTube URL *                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://youtube.com/watch?v=...                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DISPLAY OPTIONS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [✓] Featured (show prominently)                                │
│  Author: [Sir Larry]                                            │
│  Published Date: [Select date]                                  │
│                                                                  │
│  [Cancel]                              [Save Media]                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Routing

```
src/app/
├── media/
│   ├── page.tsx                    # Media landing page
│   ├── [type]/
│   │   └── page.tsx              # Filtered by type (videos, articles)
│   └── [slug]/
│       └── page.tsx              # Individual media item
│
└── admin/
    └── media/
        ├── page.tsx                # Media management
        ├── new/
        │   └── page.tsx            # Add new media
        └── [id]/
            └── edit/
                └── page.tsx        # Edit media
```

---

## API Endpoints

```
GET    /api/media                       → List all media items
GET    /api/media/[slug]                → Get single media item
GET    /api/media/featured              → Get featured items

POST   /api/admin/media                 → Create media item (admin)
PUT    /api/admin/media/[id]            → Update media item (admin)
DELETE /api/admin/media/[id]            → Delete media item (admin)

GET    /api/media/categories           → List categories
POST   /api/admin/media/categories      → Create category (admin)
PUT    /api/admin/media/categories/[id] → Update category (admin)
```

---

## Tasks

### Phase 1: Database
- [ ] Create Prisma schema for media models
- [ ] Run migration
- [ ] Seed default categories

### Phase 2: Admin Interface
- [ ] Create media management page
- [ ] Create media form (add/edit)
- [ ] Create category management
- [ ] Implement file upload for videos

### Phase 3: Frontend
- [ ] Create media landing page
- [ ] Create video player component
- [ ] Create article view component
- [ ] Add to navigation dropdown

### Phase 4: Integration
- [ ] Integrate with document sidebar
- [ ] Add media links to relevant pages
- [ ] Implement view tracking

---

## Related Specs

- Document Management System
- UX Settings & Analytics
