import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seed...");

  // Seed Site Stats
  const siteStats = await prisma.siteStats.upsert({
    where: { id: "site-stats-1" },
    update: {
      label: "Global Impact",
      value: 150,
      suffix: "K+",
      displayOrder: 1,
      subscriberCount: 2500,
      donorCount: 850,
      volunteerCount: 320,
      partnerCount: 45,
      memberCount: 15000,
      blogPostPublished: 12,
      resourcesPublished: 25,
      projectsActive: true,
    },
    create: {
      id: "site-stats-1",
      label: "Global Impact",
      value: 150,
      suffix: "K+",
      displayOrder: 1,
      subscriberCount: 2500,
      donorCount: 850,
      volunteerCount: 320,
      partnerCount: 45,
      memberCount: 15000,
      blogPostPublished: 12,
      resourcesPublished: 25,
      projectsActive: true,
    },
  });

  console.log("Created site stats:", siteStats);

  // Seed Site Settings
  const siteSettings = await prisma.siteSettings.upsert({
    where: { id: "site-settings-1" },
    update: {
      siteName: "New World Alliances Foundation",
      siteTagline: "Guardians of Humanity's Agency in an Emergent World",
      footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
      primaryColor: "#14B8A7",
      accentColor: "#F97316",
    },
    create: {
      id: "site-settings-1",
      siteName: "New World Alliances Foundation",
      siteTagline: "Guardians of Humanity's Agency in an Emergent World",
      footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
      primaryColor: "#14B8A7",
      accentColor: "#F97316",
    },
  });

  console.log("Created site settings:", siteSettings);

  // Seed Blog Categories
  const blogCategories = [
    { name: "News", slug: "news", description: "Latest news and announcements", color: "#14B8A7", sortOrder: 1 },
    { name: "Updates", slug: "updates", description: "Platform updates and changes", color: "#F97316", sortOrder: 2 },
    { name: "Resources", slug: "resources", description: "Helpful resources and guides", color: "#8B5CF6", sortOrder: 3 },
    { name: "Community", slug: "community", description: "Community spotlights and stories", color: "#EC4899", sortOrder: 4 },
    { name: "Sovereignty", slug: "sovereignty", description: "Sovereignty-related articles", color: "#10B981", sortOrder: 5 },
    { name: "Diplomacy", slug: "diplomacy", description: "Diplomacy and cooperation topics", color: "#3B82F6", sortOrder: 6 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const category of blogCategories) {
    const created = await prisma.blogCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    createdCategories[category.slug] = created.id;
    console.log(`Created blog category: ${category.name}`);
  }

  // Seed Blog Tags
  const blogTags = [
    { name: "sovereignty", slug: "sovereignty" },
    { name: "governance", slug: "governance" },
    { name: "international-law", slug: "international-law" },
    { name: "cooperation", slug: "cooperation" },
    { name: "community", slug: "community" },
    { name: "grassroots", slug: "grassroots" },
    { name: "change", slug: "change" },
    { name: "empowerment", slug: "empowerment" },
    { name: "diplomacy", slug: "diplomacy" },
    { name: "architecture", slug: "architecture" },
    { name: "transparency", slug: "transparency" },
  ];

  const createdTags: Record<string, string> = {};
  for (const tag of blogTags) {
    const created = await prisma.blogTag.upsert({
      where: { slug: tag.slug },
      update: tag,
      create: tag,
    });
    createdTags[tag.slug] = created.id;
    console.log(`Created blog tag: ${tag.name}`);
  }

  // Seed Blog Posts
  const blogPostsData = [
    {
      title: "Understanding Sovereignty in Modern Governance",
      slug: "understanding-sovereignty-modern-governance",
      excerpt: "An exploration of how nations can maintain their sovereignty while participating in global cooperation.",
      content: `# Understanding Sovereignty in Modern Governance

In an era of increasing global interconnection, the concept of sovereignty has never been more critical—or more complex. This comprehensive guide explores how nations can maintain their inherent sovereignty while actively participating in global cooperation frameworks.

## The Foundation of Sovereign Rights

Sovereignty is not merely a political concept; it is the fundamental right of nations and peoples to self-determination. This right is enshrined in numerous international agreements, including the United Nations Charter itself.

### Key Principles

1. **Territorial Integrity**: The right of nations to govern within their recognized borders
2. **Self-Determination**: The ability of peoples to choose their political status
3. **Non-Intervention**: The principle that states should not interfere in internal affairs of others
4. **Equality of States**: All nations, regardless of size, have equal rights under international law

## Balancing Act: Unity Without Uniformity

The challenge of our time is maintaining unity in global cooperation while preserving the diversity of sovereign nations. New World Alliances advocates for:

- Transparent governance structures
- Accountable international institutions
- People-first policy making
- Preservation of cultural and national identity

## Moving Forward

As we navigate these complex waters, remember that true global cooperation enhances rather than diminishes national sovereignty. The goal is not to create a homogenized world order, but a tapestry of nations working together while maintaining their unique identities.`,
      author: "New World Alliances Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "governance", "international-law", "cooperation"],
      status: "PUBLISHED" as const,
      featured: true,
      views: 1250,
      readTime: 8,
      publishedAt: new Date("2024-01-15"),
      metaTitle: "Understanding Sovereignty in Modern Governance | NWA",
      metaDescription: "An exploration of how nations can maintain their sovereignty while participating in global cooperation frameworks.",
    },
    {
      title: "The Role of Community in Global Change",
      slug: "role-community-global-change",
      excerpt: "How grassroots movements and local communities are shaping international policy and driving meaningful change.",
      content: `# The Role of Community in Global Change

The most profound changes in human history have often begun at the community level. Today, we explore how grassroots movements and local communities are not just participating in global change—they are driving it.

## The Power of Collective Action

When communities unite around shared values and common goals, they create forces that can reshape national and international policies. This isn't just theory—it's happening right now across the globe.

### Case Studies in Community Power

1. **Environmental Justice Movements**: Local communities successfully challenging corporate pollution
2. **Food Sovereignty Initiatives**: Farmers reclaiming control over seeds and agricultural practices
3. **Digital Rights Advocacy**: Communities fighting for privacy and data protection
4. **Healthcare Access Campaigns**: Grassroots efforts expanding medical care to underserved populations

## Building Bridges Between Communities

True global change requires connection. New World Alliances works to:

- Facilitate dialogue between communities across borders
- Share successful strategies and approaches
- Build solidarity networks for mutual support
- Amplify community voices in international forums

## Your Role in the Movement

Every individual has the power to contribute to global change. Whether through:
- Sharing knowledge and resources
- Participating in local governance
- Supporting aligned initiatives
- Connecting with like-minded individuals

The path to meaningful global transformation runs through empowered communities.`,
      author: "Sir Larry",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "change", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 890,
      readTime: 6,
      publishedAt: new Date("2024-02-01"),
      metaTitle: "The Role of Community in Global Change | NWA",
      metaDescription: "How grassroots movements and local communities are shaping international policy and driving meaningful change.",
    },
    {
      title: "Diplomatic Architecture for the 21st Century",
      slug: "diplomatic-architecture-21st-century",
      excerpt: "Reimagining how diplomacy can serve liberation rather than control in our interconnected world.",
      content: `# Diplomatic Architecture for the 21st Century

Traditional diplomacy was built for a different era. Today, we need new frameworks that serve humanity's liberation rather than its control.

## The Problem with Old Models

Existing diplomatic structures often:
- Prioritize state interests over human welfare
- Operate with limited transparency
- Exclude voices of ordinary people
- Serve established power structures

## A New Approach

New World Alliances proposes a diplomatic architecture that:

### Puts People First
Every diplomatic initiative should answer one question: Does this serve humanity's agency?

### Operates Transparently
No more backroom deals. Communities deserve to understand and participate in decisions that affect them.

### Preserves Sovereignty
Global cooperation should enhance, not diminish, the inherent sovereignty of nations and individuals.

### Embraces Diversity
Unity does not require uniformity. Our model celebrates cultural, political, and economic diversity.

## Implementation Strategy

1. **Document and Translate**: Making complex governance accessible
2. **Educate and Empower**: Building understanding at the community level
3. **Connect and Collaborate**: Linking aligned individuals and organizations
4. **Advocate and Act**: Moving from theory to practical implementation

## Join the Conversation

This isn't about rejecting global cooperation—it's about reshaping it to serve humanity. Your voice matters in this conversation.`,
      author: "New World Alliances Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "architecture", "cooperation", "transparency"],
      status: "PUBLISHED" as const,
      featured: true,
      views: 1560,
      readTime: 7,
      publishedAt: new Date("2024-02-15"),
      metaTitle: "Diplomatic Architecture for the 21st Century | NWA",
      metaDescription: "Reimagining how diplomacy can serve liberation rather than control in our interconnected world.",
    },
  ];

  for (const postData of blogPostsData) {
    const { tagSlugs, ...postFields } = postData;
    const post = await prisma.blogPost.upsert({
      where: { slug: postFields.slug },
      update: {
        ...postFields,
        categoryId: postFields.categoryId,
      },
      create: {
        ...postFields,
        categoryId: postFields.categoryId,
      },
    });

    // Create tag relations
    for (const tagSlug of tagSlugs) {
      const tagId = createdTags[tagSlug];
      if (tagId) {
        await prisma.blogPostTag.upsert({
          where: {
            postId_tagId: { postId: post.id, tagId },
          },
          update: {},
          create: { postId: post.id, tagId },
        });
      }
    }
    console.log(`Created blog post: ${post.title}`);
  }

  // Seed Resources
  const resources = [
    {
      title: "Foundational Ordinances Document",
      slug: "foundational-ordinances-document",
      description: "The core document establishing the legal framework and principles of New World Alliances.",
      content: `# Foundational Ordinances

This document outlines the foundational principles and legal framework that guides New World Alliances in its mission to ensure emerging global structures remain accountable to the people they serve.

## Core Principles

### Principle 1: Sovereignty of Nations
Every nation maintains its inherent right to self-governance and territorial integrity.

### Principle 2: Accountability
All global governance structures must remain accountable to the people they claim to serve.

### Principle 3: Transparency
Decisions affecting humanity must be made through transparent processes.

### Principle 4: Unity Without Uniformity
Global cooperation should enhance, not diminish, the diversity of nations and peoples.

## Implementation Framework

This ordinance provides the foundation for:
- Community empowerment initiatives
- Diplomatic engagement protocols
- Resource distribution guidelines
- Accountability mechanisms`,
      category: "Ordinances",
      tags: ["foundational", "ordinances", "legal", "principles"],
      featured: true,
      downloadCount: 450,
    },
    {
      title: "Community Engagement Toolkit",
      slug: "community-engagement-toolkit",
      description: "Practical resources for building and engaging community networks.",
      content: `# Community Engagement Toolkit

A comprehensive guide for building strong, engaged communities around shared values and goals.

## Getting Started

### 1. Identify Your Community
- Define shared values and interests
- Map existing networks and relationships
- Identify potential allies and partners

### 2. Build Your Foundation
- Establish clear communication channels
- Create shared spaces for dialogue
- Develop governance structures

### 3. Grow Your Network
- Host community events
- Create educational content
- Facilitate meaningful connections

## Tools and Templates

This toolkit includes templates for:
- Community meeting agendas
- Outreach communications
- Survey and feedback forms
- Partnership proposals`,
      category: "Toolkits",
      tags: ["community", "toolkit", "engagement", "resources"],
      featured: true,
      downloadCount: 280,
    },
    {
      title: "Diplomatic Framework Guide",
      slug: "diplomatic-framework-guide",
      description: "Understanding the diplomatic architecture proposed by New World Alliances.",
      content: `# Diplomatic Framework Guide

An in-depth guide to understanding and implementing the diplomatic architecture proposed by New World Alliances.

## Framework Overview

Our diplomatic framework is built on four pillars:

### Pillar 1: Sovereignty & Lawful Governance
Clarifying and reclaiming lawful jurisdiction through existing constitutions and international law.

### Pillar 2: Diplomatic Architecture
Translating abstract patterns of global governance into grounded, actionable models.

### Pillar 3: Community Empowerment
Ensuring unity does not mean uniformity, and diplomacy serves liberation not control.

### Pillar 4: Global Cooperation
Building alliances across nations while protecting inherent sovereignty.

## Implementation Steps

1. Study existing frameworks
2. Identify alignment opportunities
3. Build local coalitions
4. Connect to global networks
5. Advocate for change`,
      category: "Guides",
      tags: ["diplomacy", "framework", "guide", "architecture"],
      featured: false,
      downloadCount: 195,
    },
  ];

  for (const resource of resources) {
    await prisma.resource.upsert({
      where: { slug: resource.slug },
      update: resource,
      create: resource,
    });
    console.log(`Created resource: ${resource.title}`);
  }

  // Seed Projects
  const projects = [
    {
      title: "Global Sovereignty Initiative",
      slug: "global-sovereignty-initiative",
      description: `A comprehensive initiative to educate communities about their inherent sovereignty rights and provide tools for reclaiming lawful governance.

This project works with communities worldwide to:
- Understand existing constitutional frameworks
- Navigate international law provisions
- Build local accountability structures
- Connect with aligned global networks

Our goal is to ensure that every community has the knowledge and resources to participate meaningfully in governance decisions that affect their lives.`,
      category: "Education",
      progress: 65,
      goalAmount: 50000,
      raisedAmount: 32500,
      donorCount: 145,
      beneficiaryCount: 2500,
      volunteerCount: 85,
      partnerCount: 12,
      startDate: new Date("2024-01-01"),
      featured: true,
    },
    {
      title: "Community Empowerment Network",
      slug: "community-empowerment-network",
      description: `Building a global network of empowered communities working together for meaningful change.

This initiative focuses on:
- Creating local community hubs
- Facilitating knowledge exchange
- Building solidarity networks
- Amplifying community voices

Through this network, communities can share resources, strategies, and support to achieve common goals while maintaining their unique identities and sovereignty.`,
      category: "Community",
      progress: 45,
      goalAmount: 75000,
      raisedAmount: 33750,
      donorCount: 210,
      beneficiaryCount: 5000,
      volunteerCount: 120,
      partnerCount: 25,
      startDate: new Date("2024-02-01"),
      featured: true,
    },
    {
      title: "Diplomatic Training Program",
      slug: "diplomatic-training-program",
      description: `An educational program designed to train community leaders in diplomatic engagement and governance participation.

This program provides:
- Understanding of international frameworks
- Skills for effective advocacy
- Tools for transparent governance
- Networks for collaborative action

Graduates of this program are equipped to represent their communities in meaningful diplomatic engagements at local, national, and international levels.`,
      category: "Training",
      progress: 30,
      goalAmount: 35000,
      raisedAmount: 10500,
      donorCount: 78,
      beneficiaryCount: 150,
      volunteerCount: 25,
      partnerCount: 8,
      startDate: new Date("2024-03-01"),
      featured: false,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project,
    });
    console.log(`Created project: ${project.title}`);
  }

  console.log("\n=== Seed completed successfully! ===");
  console.log(`- Site Stats: 1 record`);
  console.log(`- Site Settings: 1 record`);
  console.log(`- Blog Posts: ${blogPostsData.length} records`);
  console.log(`- Resources: ${resources.length} records`);
  console.log(`- Projects: ${projects.length} records`);

  // Seed Roles
  console.log("\nSeeding roles and permissions...");
  const roles = [
    { name: "Super Admin", slug: "super-admin", description: "Full system access", isSystem: true, priority: 100 },
    { name: "Admin", slug: "admin", description: "Administrative access", isSystem: true, priority: 90 },
    { name: "Editor", slug: "editor", description: "Content management", isSystem: true, priority: 70 },
    { name: "Member", slug: "member", description: "Paid member access", isSystem: true, priority: 50 },
    { name: "User", slug: "user", description: "Basic registered user", isSystem: true, priority: 10 },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { slug: role.slug },
      update: role,
      create: role,
    });
    console.log(`Created role: ${role.name}`);
  }

  // Seed Permissions
  const permissions = [
    // User Management
    { name: "View Users", slug: "users.view", module: "users", action: "view" },
    { name: "Create Users", slug: "users.create", module: "users", action: "create" },
    { name: "Update Users", slug: "users.update", module: "users", action: "update" },
    { name: "Delete Users", slug: "users.delete", module: "users", action: "delete" },

    // Documents
    { name: "View Documents", slug: "documents.view", module: "documents", action: "view" },
    { name: "Create Documents", slug: "documents.create", module: "documents", action: "create" },
    { name: "Update Documents", slug: "documents.update", module: "documents", action: "update" },
    { name: "Delete Documents", slug: "documents.delete", module: "documents", action: "delete" },

    // Blog Management
    { name: "View Blog Posts", slug: "blog.view", module: "blog", action: "view" },
    { name: "Create Blog Posts", slug: "blog.create", module: "blog", action: "create" },
    { name: "Edit Any Blog Post", slug: "blog.edit", module: "blog", action: "edit" },
    { name: "Edit Own Blog Posts", slug: "blog.edit_own", module: "blog", action: "edit_own" },
    { name: "Publish Blog Posts", slug: "blog.publish", module: "blog", action: "publish" },
    { name: "Delete Blog Posts", slug: "blog.delete", module: "blog", action: "delete" },
    { name: "Manage Blog Categories", slug: "blog.categories", module: "blog", action: "categories" },
    { name: "Manage Blog Tags", slug: "blog.tags", module: "blog", action: "tags" },

    // Admin Access
    { name: "Access Admin", slug: "admin.access", module: "admin", action: "access" },
    { name: "Manage Site Settings", slug: "admin.settings", module: "admin", action: "settings" },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { slug: permission.slug },
      update: permission,
      create: permission,
    });
    console.log(`Created permission: ${permission.name}`);
  }

  // Assign all permissions to super-admin
  const superAdminRole = await prisma.role.findUnique({ where: { slug: "super-admin" } });
  if (superAdminRole) {
    for (const permission of permissions) {
      const perm = await prisma.permission.findUnique({ where: { slug: permission.slug } });
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: perm.id } },
          update: {},
          create: { roleId: superAdminRole.id, permissionId: perm.id },
        });
      }
    }
  }

  // Create super admin user
  const hashedPassword = await bcrypt.hash("Admin123!", 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@nwa.org" },
    update: { passwordHash: hashedPassword, name: "System Administrator", slug: "system-administrator", status: "ACTIVE", emailVerified: new Date() },
    create: { email: "admin@nwa.org", passwordHash: hashedPassword, name: "System Administrator", slug: "system-administrator", status: "ACTIVE", emailVerified: new Date() },
  });

  // Assign super-admin role to user
  if (superAdminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: superAdmin.id, roleId: superAdminRole.id } },
      update: {},
      create: { userId: superAdmin.id, roleId: superAdminRole.id, assignedBy: "system" },
    });
  }

  console.log(`- Roles: ${roles.length} records`);
  console.log(`- Permissions: ${permissions.length} records`);
  console.log(`- Super Admin: admin@nwa.org (password: Admin123!)`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
