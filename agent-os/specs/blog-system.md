# Blog System Specification

## Overview

A full-featured blog system for news, updates, and articles. Integrates with the media system for content management and uses the Humanite design system for styling.

---

## Architecture

### Blog Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  BLOG                                                              │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  /blog                    → Blog listing page                   │
│  /blog/[slug]             → Individual blog post                │
│  /blog/category/[slug]    → Posts by category                   │
│  /blog/tag/[slug]         → Posts by tag                         │
│  /blog/author/[id]        → Posts by author                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// BLOG POSTS
// ============================================
model BlogPost {
  id              String   @id @default(cuid())

  // Content
  title           String
  slug            String   @unique
  excerpt         String?  @db.Text
  content         String   @db.Text

  // Featured Image
  featuredImage   String?
  imageAlt        String?

  // Categorization
  categoryId      String?
  category        BlogCategory? @relation(fields: [categoryId], references: [id])

  // Author
  authorId        String
  author          User     @relation(fields: [authorId], references: [id])

  // Publishing
  status          PostStatus @default(DRAFT)
  publishedAt     DateTime?

  // Display
  featured        Boolean  @default(false)
  allowComments   Boolean  @default(true)
  sortOrder       Int      @default(0)

  // SEO
  metaTitle       String?
  metaDescription String?

  // Stats
  viewCount       Int      @default(0)
  readTime        Int?// Estimated read time in minutes

  // Relations
  tags            BlogPostTag[]

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([status])
  @@index([publishedAt])
  @@index([categoryId])
  @@map("blog_posts")
}

// ============================================
// BLOG CATEGORIES
// ============================================
model BlogCategory {
  id          String     @id @default(cuid())
  name        String
  slug        String     @unique
  description String?

  // Display
  color       String?    @default("#14B8A7")
  icon        String?
  sortOrder   Int        @default(0)

  // Relations
  posts       BlogPost[]

  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@map("blog_categories")
}

// ============================================
// BLOG TAGS
// ============================================
model BlogTag {
  id          String     @id @default(cuid())
  name        String     @unique
  slug        String     @unique

  // Relations
  posts       BlogPostTag[]

  @@map("blog_tags")
}

// ============================================
// BLOG POST-TAG RELATION
// ============================================
model BlogPostTag {
  postId    String
  tagId     String

  post      BlogPost @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag       BlogTag @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
  @@map("blog_post_tags")
}

// ============================================
// POST STATUS ENUM
// ============================================
enum PostStatus {
  DRAFT       // Work in progress
  SCHEDULED   // Scheduled for future publish
  PUBLISHED   // Live and visible
  ARCHIVED    // Archived, not visible
}
```

---

## Frontend Components

### Blog Listing Page

```
┌─────────────────────────────────────────────────────────────────┐
│  BLOG                                                  [Search...]│
│  Latest News & Updates                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ FEATURED POST                                    [Image]│   │
│  │ ─────────────────────────────────────────────────────── │   │
│  │                                                          │   │
│  │  [Category Badge]                                        │   │
│  │  Understanding Sovereignty in the Modern World           │   │
│  │                                                          │   │
│  │  Explore the concept of sovereignty and how it applies   │   │
│  │  to individuals and communities today...                 │   │
│  │                                                          │   │
│  │  [Author Avatar] John Doe  •  March 24, 2024  • 5 min    │   │
│  │                                                          │   │
│  │  [Read More →]                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  RECENT POSTS                                                    │
│  ─────────────────────────────────────────────────────────────  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ [Image]      │ │ [Image]      │ │ [Image]      │            │
│  │ Category     │ │ Category     │ │ Category     │            │
│  │ Post Title   │ │ Post Title   │ │ Post Title   │            │
│  │ Excerpt...   │ │ Excerpt...   │ │ Excerpt...   │            │
│  │ Date • Read  │ │ Date • Read  │ │ Date • Read  │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│                                                                  │
│  [← Previous]  1  2  3  ...  10[Next →]                        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Blog Post Page

```
┌─────────────────────────────────────────────────────────────────┐
│  [Featured Image - Full Width]                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ← Back to Blog                                                  │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                          │   │
│  │  [Category]                        March 24, 2024       │   │
│  │                                                          │   │
│  │  Understanding Sovereignty in the Modern World          │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────────┐│   │
│  │  │ [Avatar] John Doe                                  ││   │
│  │  │          Author                                    ││   │
│  │  └────────────────────────────────────────────────────┘│   │
│  │                                                          │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  ARTICLE CONTENT                                        │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │                                                          │   │
│  │  [Rich text content with images, headings, etc.]        │   │
│  │                                                          │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  TAGS                                                    │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  [sovereignty] [diplomacy] [community]                  │   │
│  │                                                          │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  SHARE                                                   │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  [Facebook] [Twitter] [LinkedIn] [Copy Link]            │   │
│  │                                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  AUTHOR BIO                                                      │
│  ─────────────────────────────────────────────────────────────  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ [Avatar]  John Doe                                      │   │
│  │           Writer & Researcher                            │   │
│  │           Bio text here...                               │   │
│  │           [View All Posts]                               │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  RELATED POSTS                                                   │
│  ─────────────────────────────────────────────────────────────  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ Related 1    │ │ Related 2    │ │ Related 3    │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Blog Sidebar

```
┌─────────────────────────────┐
│  SIDEBAR                     │
├─────────────────────────────┤
│                              │
│  SEARCH                      │
│  ┌─────────────────────────┐│
│  │ [Search posts...]   🔍  ││
│  └─────────────────────────┘│
│                              │
│  ─────────────────────────  │
│  CATEGORIES                  │
│  ─────────────────────────  │
│  • News (24)                │
│  • Updates (12)             │
│  • Resources (8)            │
│  • Community (15)           │
│                              │
│  ─────────────────────────  │
│  RECENT POSTS                │
│  ─────────────────────────  │
│  ┌─────────────────────────┐│
│  │ [Img] Post Title 1      ││
│  │       March 24, 2024    ││
│  ├─────────────────────────┤│
│  │ [Img] Post Title 2      ││
│  │       March 23, 2024    ││
│  └─────────────────────────┘│
│                              │
│  ─────────────────────────  │
│  TAGS                        │
│  ─────────────────────────  │
│  [sovereignty] [diplomacy]  │
│  [community] [resources]    │
│  [news] [updates]           │
│                              │
│  ─────────────────────────  │
│  NEWSLETTER                  │
│  ─────────────────────────  │
│  Get the latest updates     │
│  ┌─────────────────────────┐│
│  │ Enter your email        ││
│  └─────────────────────────┘│
│  [Subscribe]                │
│                              │
└─────────────────────────────┘
```

---

## Admin Interface

### Blog Management

```
┌─────────────────────────────────────────────────────────────────┐
│  BLOG POSTS                                    [+ New Post]     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Filters: [All Status ▼] [All Categories ▼] [Search...   🔍]   │
│                                                                  │
│  ┌────────┬──────────────┬──────────┬──────────┬────────┬────┐│
│  │ Status │ Title        │ Category │ Author   │ Date   │ ⋮││
│  ├────────┼──────────────┼──────────┼──────────┼────────┼────┤│
│  │ 🟢 Pub │ Sovereignty  │ News     │ John D.  │ Mar 24 │ ⋮││
│  │ 🟡 Sch │ Update Post  │ Updates  │ Jane S.  │ Mar 25 │ ⋮││
│  │ ⚪ Draf │ Draft Post   │ Resources│ Mike B.  │ -      │ ⋮││
│  └────────┴──────────────┴──────────┴──────────┴────────┴────┘│
│                                                                  │
│  [← Previous]  1  2  3[Next →]                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Post Editor

```
┌─────────────────────────────────────────────────────────────────┐
│  EDIT POST                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Understanding Sovereignty in the Modern World             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Slug (auto-generated)                                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ understanding-sovereignty-modern-world                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Category                                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [News ▼]                                                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Excerpt                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ A brief introduction to the concept of sovereignty...    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  FEATURED IMAGE                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                                                          │   │
│  │            [Current Image or Upload Placeholder]         │   │
│  │                                                          │   │
│  │                 [Upload Image]                           │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Alt Text                                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Description of image for accessibility                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  CONTENT                                                         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                                                          │   │
│  │  [Rich Text Editor Toolbar]                              │   │
│  │  B I U • H1 H2 H3 • • • 🖼️ 🔗                            │   │
│  │  ──────────────────────────────────────────────────────  │   │
│  │                                                          │   │
│  │  Post content goes here...                              │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  TAGS                                                            │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [sovereignty] [diplomacy] [+ Add Tag]                          │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  PUBLISHING                                                      │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Status:  ○ Draft  ○ Scheduled  ● Published                     │
│                                                                  │
│  Publish Date: [March 24, 2024] [12:00 PM]                      │
│                                                                  │
│  [✓] Featured (show prominently on blog page)                  │
│  [✓] Allow Comments                                           │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  SEO                                                             │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Meta Title                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Custom SEO title (optional)                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Meta Description                                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Custom SEO description for search engines...             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [Save Draft]              [Preview]              [Publish]       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Routing

```
src/app/
├── blog/
│   ├── page.tsx                    # Blog listing
│   ├── [slug]/
│   │   └── page.tsx              # Individual post
│   ├── category/
│   │   └── [slug]/
│   │       └── page.tsx          # Posts by category
│   ├── tag/
│   │   └── [slug]/
│   │       └── page.tsx          # Posts by tag
│   └── author/
│       └── [id]/
│           └── page.tsx          # Posts by author
│
└── admin/
    └── blog/
        ├── page.tsx                # Post management
        ├── new/
        │   └── page.tsx            # New post
        ├── [id]/
        │   └── edit/
        │       └── page.tsx        # Edit post
        └── categories/
            └── page.tsx            # Category management
```

---

## API Endpoints

```
# Public
GET    /api/blog                        → List published posts
GET    /api/blog/[slug]                 → Get single post
GET    /api/blog/featured              → Get featured posts
GET    /api/blog/categories            → List categories
GET    /api/blog/tags                  → List tags

# Admin
POST   /api/admin/blog                 → Create post
PUT    /api/admin/blog/[id]            → Update post
DELETE /api/admin/blog/[id]            → Delete post
POST   /api/admin/blog/upload          → Upload post image

POST   /api/admin/blog/categories      → Create category
PUT    /api/admin/blog/categories/[id] → Update category
DELETE /api/admin/blog/categories/[id] → Delete category
```

---

## Default Categories

| Category | Slug | Description |
|----------|------|-------------|
| News | `news` | Latest news and announcements |
| Updates | `updates` | Platform updates and changes |
| Resources | `resources` | Helpful resources and guides |
| Community | `community` | Community spotlights and stories |
| Sovereignty | `sovereignty` | Sovereignty-related articles |
| Diplomacy | `diplomacy` | Diplomacy and cooperation topics |

---

## Rich Text Editor Features

The blog content editor supports:

- **Headings**: H1, H2, H3
- **Text Formatting**: Bold, Italic, Underline, Strikethrough
- **Lists**: Ordered, Unordered
- **Links**: Internal and external
- **Images**: Upload and embed
- **Videos**: YouTube/Vimeo embeds
- **Code Blocks**: Syntax highlighting
- **Blockquotes**: Styled quotes
- **Tables**: Simple tables
- **Horizontal Rules**: Section dividers

---

## Tasks

### Phase 1: Database
- [x] Create BlogPost model
- [x] Create BlogCategory model
- [x] Create BlogTag models
- [x] Run migration
- [x] Seed default categories

### Phase 2: Admin Interface
- [x] Create blog management page
- [x] Create post editor with rich text
- [ ] Create category management page
- [ ] Implement image upload

### Phase 3: Frontend
- [x] Create blog listing page
- [x] Create blog post page (`/blog/[slug]`)
- [x] Create blog sidebar component
- [ ] Create category/tag filter pages
- [x] Implement pagination

### Phase 4: Integration
- [x] Add blog to navigation
- [x] Implement SEO meta tags (metaTitle, metaDescription)
- [x] Add social sharing
- [ ] Connect to newsletter system

### RBAC Permissions (Implemented)
- `blog.view` - View blog posts
- `blog.create` - Create new blog posts
- `blog.edit` - Edit any blog post
- `blog.edit_own` - Edit own blog posts only
- `blog.publish` - Publish/blog posts
- `blog.delete` - Delete blog posts
- `blog.categories` - Manage categories
- `blog.tags` - Manage tags

### API Endpoints (Completed)
- `GET /api/blog` - List published posts with pagination
- `GET /api/blog/[slug]` - Get single post with view tracking
- `GET /api/blog/categories` - List categories with post counts
- `GET /api/blog/tags` - List tags with post counts
- `GET /api/admin/blog` - List all posts (admin)
- `POST /api/admin/blog` - Create new post
- `PUT /api/admin/blog/[id]` - Update post
- `DELETE /api/admin/blog/[id]` - Delete post

---

## Related Specs

- Design System (Humanite)
- Media Section
- UX Settings & Analytics
- Authentication & RBAC
