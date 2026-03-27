import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";
import type { Resource, ResourceCategory, ResourceTag, ResourceTagRel } from "@/generated/prisma/client";
import type { ResourceType, AccessLevel } from "@/generated/prisma/enums";

// Type for resources with includes
export type ResourceWithRelations = Resource & {
  category: ResourceCategory | null;
  tags: (ResourceTagRel & { tag: ResourceTag })[];
};

// ============================================
// RESOURCE SERVICE
// ============================================

export interface CreateResourceData {
  title: string;
  slug?: string;
  description?: string;
  content?: string;
  type: ResourceType;
  categoryId?: string;
  fileName?: string;
  filePath?: string;
  fileType?: string;
  fileSize?: number;
  thumbnailPath?: string;
  externalUrl?: string;
  embedCode?: string;
  duration?: number;
  author?: string;
  source?: string;
  publishedAt?: Date;
  accessLevel?: AccessLevel;
  requiresAuth?: boolean;
  featured?: boolean;
  tags?: string[];
  createdBy?: string;
}

export interface ResourceFilter {
  type?: ResourceType;
  categoryId?: string;
  accessLevel?: AccessLevel;
  featured?: boolean;
  isActive?: boolean;
  search?: string;
  tags?: string[];
}

export class ResourceService {
  // Create resource
  static async create(data: CreateResourceData): Promise<Resource> {
    const slug = data.slug || this.generateSlug(data.title);
    const tags = data.tags || [];

    // Handle tags - create if not exist
    if (tags.length > 0) {
      for (const tagName of tags) {
        await prisma.resource_tags.upsert({
          where: { name: tagName },
          update: {},
          create: { name: tagName, slug: tagName.toLowerCase().replace(/\s+/g, "-") },
        });
      }
    }

    const resource = await prisma.resources.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        content: data.content,
        type: data.type,
        categoryId: data.categoryId,
        fileName: data.fileName,
        filePath: data.filePath,
        fileType: data.fileType,
        fileSize: data.fileSize,
        thumbnailPath: data.thumbnailPath,
        externalUrl: data.externalUrl,
        embedCode: data.embedCode,
        duration: data.duration,
        author: data.author,
        source: data.source,
        publishedAt: data.publishedAt,
        accessLevel: data.accessLevel || "PUBLIC",
        requiresAuth: data.requiresAuth || false,
        featured: data.featured || false,
        createdBy: data.createdBy,
      },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });

    // Connect tags
    if (tags.length > 0) {
      const tagRecords = await prisma.resource_tags.findMany({
        where: { name: { in: tags } },
      });

      await prisma.resource_tag_rels.createMany({
        data: tagRecords.map((tag) => ({
          resourceId: resource.id,
          tagId: tag.id,
        })),
        skipDuplicates: true,
      });
    }

    return resource;
  }

  // Get resource by ID
  static async getById(id: string): Promise<ResourceWithRelations | null> {
    return prisma.resources.findUnique({
      where: { id },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  // Get resource by slug
  static async getBySlug(slug: string): Promise<ResourceWithRelations | null> {
    return prisma.resources.findUnique({
      where: { slug },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  // List resources with filters
  static async list(
    filter: ResourceFilter = {},
    page: number = 1,
    limit: number = 20
  ): Promise<{ resources: ResourceWithRelations[]; total: number }> {
    const where: Record<string, unknown> = {
      isActive: filter.isActive ?? true,
    };

    if (filter.type) where.type = filter.type;
    if (filter.categoryId) where.categoryId = filter.categoryId;
    if (filter.accessLevel) where.accessLevel = filter.accessLevel;
    if (filter.featured !== undefined) where.featured = filter.featured;

    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { description: { contains: filter.search, mode: "insensitive" } },
        { author: { contains: filter.search, mode: "insensitive" } },
        { content: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    if (filter.tags && filter.tags.length > 0) {
      where.tags = {
        some: {
          tag: { name: { in: filter.tags } },
        },
      };
    }

    const [resources, total] = await Promise.all([
      prisma.resources.findMany({
        where,
        include: {
          category: true,
          tags: { include: { tag: true } },
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.resources.count({ where }),
    ]);

    return { resources, total };
  }

  // Full-text search using PostgreSQL's to_tsvector
  static async fullTextSearch(
    query: string,
    options: {
      type?: ResourceType;
      categoryId?: string;
      accessLevel?: AccessLevel;
      isActive?: boolean;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ resources: ResourceWithRelations[]; total: number }> {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const offset = (page - 1) * limit;

    // Prepare the search query for tsquery
    const searchQuery = query
      .split(/\s+/)
      .filter(Boolean)
      .map((term) => `${term}:*`)
      .join(" & ");

    // Build the WHERE clause conditions
    const conditions: string[] = ["r.is_active = true"];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (options.type) {
      conditions.push(`r.type = $${paramIndex++}`);
      params.push(options.type);
    }
    if (options.categoryId) {
      conditions.push(`r.category_id = $${paramIndex++}`);
      params.push(options.categoryId);
    }
    if (options.accessLevel) {
      conditions.push(`r.access_level = $${paramIndex++}`);
      params.push(options.accessLevel);
    }
    if (options.isActive !== undefined) {
      conditions.push(`r.is_active = $${paramIndex++}`);
      params.push(options.isActive);
    }

    const whereClause = conditions.join(" AND ");

    // Execute full-text search query
    const results = await prisma.$queryRawUnsafe<
      Array<{ id: string; rank: number }>
    >(
      `
      SELECT r.id, ts_rank(
        to_tsvector('english', coalesce(r.title, '') || ' ' || coalesce(r.description, '') || ' ' || coalesce(r.content, '') || ' ' || coalesce(r.author, '')),
        to_tsquery('english', $${paramIndex++})
      ) as rank
      FROM resources r
      WHERE ${whereClause}
      AND to_tsvector('english', coalesce(r.title, '') || ' ' || coalesce(r.description, '') || ' ' || coalesce(r.content, '') || ' ' || coalesce(r.author, ''))
          @@ to_tsquery('english', $${paramIndex - 1})
      ORDER BY rank DESC, r.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `,
      ...params,
      searchQuery,
      limit,
      offset
    );

    // Get total count
    const countResult = await prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
      `
      SELECT COUNT(*) as count
      FROM resources r
      WHERE ${whereClause}
      AND to_tsvector('english', coalesce(r.title, '') || ' ' || coalesce(r.description, '') || ' ' || coalesce(r.content, '') || ' ' || coalesce(r.author, ''))
          @@ to_tsquery('english', $1)
    `,
      ...params.slice(0, -2), // Remove limit and offset params
      searchQuery
    );

    const total = Number(countResult[0]?.count || 0);

    // Fetch full resource data for the results
    const resources = await Promise.all(
      results.map((result) => this.getById(result.id))
    );

    return {
      resources: resources.filter((r): r is ResourceWithRelations => r !== null),
      total,
    };
  }

  // Update resource
  static async update(id: string, data: Partial<CreateResourceData>): Promise<Resource> {
    const updateData: Record<string, unknown> = { ...data };

    if (data.tags) {
      // Remove existing tags
      await prisma.resource_tag_rels.deleteMany({ where: { resourceId: id } });

      // Create/get tags and connect
      for (const tagName of data.tags) {
        const tag = await prisma.resource_tags.upsert({
          where: { name: tagName },
          update: {},
          create: { name: tagName, slug: tagName.toLowerCase().replace(/\s+/g, "-") },
        });

        await prisma.resource_tag_rels.create({
          data: { resourceId: id, tagId: tag.id },
        });
      }
      delete updateData.tags;
    }

    return prisma.resources.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  // Delete resource
  static async delete(id: string): Promise<void> {
    await prisma.resources.delete({ where: { id } });
  }

  // Increment view count
  static async incrementViewCount(id: string): Promise<void> {
    await prisma.resources.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }

  // Increment download count
  static async incrementDownloadCount(id: string): Promise<void> {
    await prisma.resources.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });
  }

  // Generate masked download token
  static async generateDownloadToken(
    resourceId: string,
    userId?: string,
    expiryMinutes: number = 60
  ): Promise<string> {
    const token = `dl_${nanoid(32)}`;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    await prisma.resource_downloads.create({
      data: {
        resourceId,
        token,
        userId,
        expiresAt,
      },
    });

    return token;
  }

  // Validate and use download token
  static async validateDownloadToken(
    token: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<Resource | null> {
    const download = await prisma.resource_downloads.findUnique({
      where: { token },
      include: { resource: true },
    });

    if (!download || download.expiresAt < new Date()) {
      return null;
    }

    // Update download record
    await prisma.resource_downloads.update({
      where: { id: download.id },
      data: { ipAddress, userAgent, downloadedAt: new Date() },
    });

    // Increment download count
    await this.incrementDownloadCount(download.resourceId);

    // Delete used token
    await prisma.resource_downloads.delete({ where: { id: download.id } });

    return download.resource;
  }

  // Check access
  static async checkAccess(
    resource: Resource,
    user: { id: string; membershipType: string } | null
  ): Promise<{ canView: boolean; canDownload: boolean; reason?: string }> {
    switch (resource.accessLevel) {
      case "PUBLIC":
        return { canView: true, canDownload: true };

      case "REGISTERED":
        if (!user) {
          return { canView: false, canDownload: false, reason: "Login required" };
        }
        return { canView: true, canDownload: true };

      case "MEMBER":
        if (!user) {
          return { canView: false, canDownload: false, reason: "Login required" };
        }
        if (user.membershipType === "FREE") {
          return {
            canView: false,
            canDownload: false,
            reason: "Membership required",
          };
        }
        return { canView: true, canDownload: true };

      case "ADMIN":
        return { canView: true, canDownload: true };

      default:
        return { canView: false, canDownload: false, reason: "Access denied" };
    }
  }

  // Generate slug
  private static generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 100);
  }
}

// ============================================
// RESOURCE CATEGORY SERVICE
// ============================================

export class ResourceCategoryService {
  static async list(includeInactive: boolean = false): Promise<ResourceCategory[]> {
    return prisma.resource_categories.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        _count: { select: { resources: { where: { isActive: true } } } },
      },
      orderBy: { sortOrder: "asc" },
    });
  }

  static async getBySlug(slug: string): Promise<ResourceCategory | null> {
    return prisma.resource_categories.findUnique({
      where: { slug },
      include: {
        _count: { select: { resources: { where: { isActive: true } } } },
      },
    });
  }

  static async create(data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    color?: string;
    showInNav?: boolean;
  }): Promise<ResourceCategory> {
    return prisma.resource_categories.create({ data });
  }

  static async update(
    id: string,
    data: Partial<{
      name: string;
      slug: string;
      description: string;
      icon: string;
      color: string;
      sortOrder: number;
      isActive: boolean;
      showInNav: boolean;
    }>
  ): Promise<ResourceCategory> {
    return prisma.resource_categories.update({ where: { id }, data });
  }

  static async delete(id: string): Promise<void> {
    await prisma.resource_categories.delete({ where: { id } });
  }
}
