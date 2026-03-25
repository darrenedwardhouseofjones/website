/**
 * Script to download documents from the old NWA website and seed them into the database
 *
 * Run with: npx tsx scripts/seed-external-resources.ts
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { uploadFile } from "@/lib/storage/minio";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

// Documents from the old site
const DOCUMENTS = [
  {
    title: "Original Ordinance",
    slug: "original-ordinance",
    description:
      "Core legal foundation for the New World Alliances framework. This foundational document establishes the legal and diplomatic architecture upon which all subsequent ordinances and frameworks are built.",
    type: "DOCUMENT",
    categoryName: "Ordinances",
    accessLevel: "PUBLIC",
    featured: true,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["ordinance", "foundation", "legal", "governance"],
    fileName: "original-ordinance.pdf",
    // We'll need to get the actual URL from the site
    downloadUrl: "https://new-world-alliances.com/documents/original-ordinance.pdf",
  },
  {
    title: "New Farmers Ordinance",
    slug: "new-farmers-ordinance",
    description:
      "Extends lawful governance principles into food, land, and stewardship. This ordinance addresses the critical relationship between agricultural sovereignty and community self-determination.",
    type: "DOCUMENT",
    categoryName: "Ordinances",
    accessLevel: "PUBLIC",
    featured: true,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["ordinance", "farming", "agriculture", "land-sovereignty"],
    fileName: "new-farmers-ordinance.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/new-farmers-ordinance.pdf",
  },
  {
    title: "Charge Sheet",
    slug: "charge-sheet",
    description:
      "Formal charge sheet outlining documented breaches and lawful remedy. This document details specific grievances and the legal basis for seeking redress.",
    type: "DOCUMENT",
    categoryName: "Charge Sheets",
    accessLevel: "PUBLIC",
    featured: true,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["charges", "legal", "remedy", "accountability"],
    fileName: "charge-sheet.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/charge-sheet.pdf",
  },
  {
    title: "Relationship with the UN",
    slug: "relationship-with-un",
    description:
      "Explores how New World Alliances interfaces with existing UN structures and international law. This document clarifies the diplomatic positioning and engagement strategy.",
    type: "DOCUMENT",
    categoryName: "UN Relationship",
    accessLevel: "PUBLIC",
    featured: false,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["un", "diplomacy", "international-law", "engagement"],
    fileName: "relationship-with-un.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/relationship-with-un.pdf",
  },
  {
    title: "Tacit Agreement",
    slug: "tacit-agreement",
    description:
      "Learn how tacit agreement can protect through lawful application. This document explains the legal concept of tacit agreement and its practical applications.",
    type: "DOCUMENT",
    categoryName: "Ordinances",
    accessLevel: "PUBLIC",
    featured: false,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["tacit-agreement", "legal", "protection", "remedy"],
    fileName: "tacit-agreement.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/tacit-agreement.pdf",
  },
  {
    title: "Newsletter",
    slug: "newsletter",
    description:
      "A summary of insights, updates, and developments within NWA. Stay informed about the latest progress and initiatives.",
    type: "DOCUMENT",
    categoryName: "Newsletters",
    accessLevel: "PUBLIC",
    featured: false,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["newsletter", "updates", "developments"],
    fileName: "newsletter.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/newsletter.pdf",
  },
  {
    title: "Reforming Humanity",
    slug: "reforming-humanity",
    description:
      "A broader reflection on systemic reform, human agency, and the need for a lawful reset. This document explores the philosophical and practical foundations for meaningful change.",
    type: "DOCUMENT",
    categoryName: "Reforming Humanity",
    accessLevel: "PUBLIC",
    featured: false,
    author: "New World Alliances",
    source: "https://new-world-alliances.com",
    tags: ["reform", "humanity", "systemic-change", "philosophy"],
    fileName: "reforming-humanity.pdf",
    downloadUrl: "https://new-world-alliances.com/documents/reforming-humanity.pdf",
  },
];

async function downloadFile(url: string): Promise<Buffer | null> {
  try {
    console.log(`  Downloading from ${url}...`);
    const response = await fetch(url);

    if (!response.ok) {
      console.log(`  ✗ Failed to download: ${response.status} ${response.statusText}`);
      return null;
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.log(`  ✗ Error downloading: ${error}`);
    return null;
  }
}

async function main() {
  console.log("Starting to seed external resources...\n");

  // Get all categories
  const categories = await prisma.resourceCategory.findMany();
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  for (const doc of DOCUMENTS) {
    console.log(`Processing: ${doc.title}`);

    // Check if resource already exists
    const existing = await prisma.resource.findUnique({
      where: { slug: doc.slug },
    });

    if (existing) {
      console.log(`  ✓ Already exists, skipping...`);
      continue;
    }

    // Try to download the file
    let filePath: string | undefined;
    let fileName: string | undefined;
    let fileType: string | undefined;
    let fileSize: number | undefined;

    const fileBuffer = await downloadFile(doc.downloadUrl);

    if (fileBuffer) {
      try {
        const upload = await uploadFile(fileBuffer, doc.fileName, "application/pdf", "documents");
        filePath = upload.path;
        fileName = doc.fileName;
        fileType = upload.mimeType;
        fileSize = upload.size;
        console.log(`  ✓ Uploaded to MinIO: ${upload.path}`);
      } catch (error) {
        console.log(`  ✗ Failed to upload to MinIO: ${error}`);
      }
    } else {
      console.log(`  ⚠ Could not download file, creating resource without file`);
    }

    // Get category ID
    const categoryId = categoryMap.get(doc.categoryName);

    if (!categoryId) {
      console.log(`  ✗ Category not found: ${doc.categoryName}`);
      continue;
    }

    // Create tags
    const tagIds: string[] = [];
    for (const tagName of doc.tags) {
      const tag = await prisma.resourceTag.upsert({
        where: { name: tagName },
        update: {},
        create: {
          name: tagName,
          slug: tagName.toLowerCase().replace(/\s+/g, "-"),
        },
      });
      tagIds.push(tag.id);
    }

    // Create resource
    try {
      const resource = await prisma.resource.create({
        data: {
          title: doc.title,
          slug: doc.slug,
          description: doc.description,
          type: doc.type as "DOCUMENT",
          categoryId,
          fileName,
          filePath,
          fileType,
          fileSize,
          author: doc.author,
          source: doc.source,
          accessLevel: doc.accessLevel as "PUBLIC",
          featured: doc.featured,
          isActive: true,
        },
      });

      // Connect tags
      if (tagIds.length > 0) {
        await prisma.resourceTagRel.createMany({
          data: tagIds.map((tagId) => ({
            resourceId: resource.id,
            tagId,
          })),
          skipDuplicates: true,
        });
      }

      console.log(`  ✓ Created resource: ${resource.id}`);
    } catch (error) {
      console.log(`  ✗ Failed to create resource: ${error}`);
    }

    console.log("");
  }

  console.log("Done seeding external resources!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
