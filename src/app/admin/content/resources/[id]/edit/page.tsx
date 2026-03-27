import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ResourceForm from "@/components/admin/ResourceForm";

export const dynamic = "force-dynamic";

async function getResource(id: string) {
  return prisma.resources.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      content: true,
      type: true,
      categoryId: true,
      accessLevel: true,
      featured: true,
      author: true,
      source: true,
      externalUrl: true,
      fileName: true,
      filePath: true,
      fileSize: true,
      fileType: true,
      resource_tag_rels: {
        include: {
          resource_tags: { select: { id: true, name: true } },
        },
      },
    },
  });
}

async function getCategories() {
  return prisma.resource_categories.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export default async function EditResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [resource, categories] = await Promise.all([getResource(id), getCategories()]);

  if (!resource) {
    notFound();
  }

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-6">
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Link href="/admin" className="hover:text-[#14B8A7]">
            Dashboard
          </Link>
          <span>/</span>
          <Link href="/admin/content/resources" className="hover:text-[#14B8A7]">
            Resources
          </Link>
          <span>/</span>
          <span className="text-gray-900">Edit: {resource.title}</span>
        </nav>
      </div>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Resource</h1>
        <p className="text-gray-500">Update resource details and file</p>
      </div>

      {/* Form */}
      <Suspense fallback={<div className="animate-pulse bg-white rounded-xl h-96" />}>
        <ResourceForm resource={resource} categories={categories} />
      </Suspense>
    </div>
  );
}
