import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ResourceCard from "@/components/resources/ResourceCard";
import ResourceSidebar from "@/components/resources/ResourceSidebar";

export const metadata: Metadata = {
  title: "Resources | New World Alliances",
  description: "Access documents, videos, and resources for sovereignty, diplomacy, and global cooperation.",
};

// Force dynamic rendering
export const dynamic = "force-dynamic";

async function getResources() {
  const [resources, categories] = await Promise.all([
    prisma.resource.findMany({
      where: { isActive: true, accessLevel: "PUBLIC" },
      include: { category: true, tags: { include: { tag: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 24,
    }),
    prisma.resourceCategory.findMany({
      where: { isActive: true, showInNav: true },
      include: { _count: { select: { resources: { where: { isActive: true, accessLevel: "PUBLIC" } } } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return { resources, categories };
}

export default async function ResourcesPage() {
  const { resources, categories } = await getResources();

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Resources</h1>
          <p className="text-lg text-white/90 max-w-2xl">
            Access foundational documents, educational videos, and resources for sovereignty,
            diplomacy, and global cooperation.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 shrink-0">
            <ResourceSidebar categories={categories} />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Featured Resources */}
            {resources.filter((r) => r.featured).length > 0 && (
              <section className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Featured</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {resources
                    .filter((r) => r.featured)
                    .slice(0, 2)
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} featured />
                    ))}
                </div>
              </section>
            )}

            {/* All Resources */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">All Resources</h2>
                <span className="text-sm text-gray-500">{resources.length} items</span>
              </div>

              {resources.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-xl">
                  <p className="text-gray-500">No resources available yet.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
