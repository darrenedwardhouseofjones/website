import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ResourceForm from "@/components/admin/ResourceForm";

export const dynamic = "force-dynamic";

async function getCategories() {
  return prisma.resource_categories.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export default async function NewResourcePage() {
  const categories = await getCategories();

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
          <span className="text-gray-900">New Resource</span>
        </nav>
      </div>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Resource</h1>
        <p className="text-gray-500">Upload documents, videos, or add external links</p>
      </div>

      {/* Form */}
      <Suspense fallback={<div className="animate-pulse bg-white rounded-xl h-96" />}>
        <ResourceForm categories={categories} />
      </Suspense>
    </div>
  );
}
