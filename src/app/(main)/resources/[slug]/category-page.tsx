import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ResourceCard from "@/components/resources/ResourceCard";
import ResourceSidebar from "@/components/resources/ResourceSidebar";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

async function getCategoryData(slug: string) {
  const [category, resources, categories] = await Promise.all([
    prisma.resourceCategory.findUnique({ where: { slug, isActive: true } }),
    prisma.resource.findMany({
      where: { isActive: true, accessLevel: "PUBLIC", category: { slug } },
      include: { category: true, tags: { include: { tag: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.resourceCategory.findMany({
      where: { isActive: true, showInNav: true },
      include: { _count: { select: { resources: { where: { isActive: true, accessLevel: "PUBLIC" } } } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return { category, resources, categories };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await getCategoryData(slug);
  if (!category) return { title: "Category Not Found" };

  return {
    title: `${category.name} | Resources | New World Alliances`,
    description: category.description || `Browse ${category.name} resources`,
  };
}

export default async function CategoryResourcesPage({ params }: Props) {
  const { slug } = await params;
  const { category, resources, categories } = await getCategoryData(slug);

  if (!category) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white py-12">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-white/80 mb-4">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/resources" className="hover:text-white">Resources</Link>
            <span>/</span>
            <span className="text-white">{category.name}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{category.name}</h1>
          {category.description && (
            <p className="text-lg text-white/90 max-w-2xl">{category.description}</p>
          )}
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 shrink-0">
            <ResourceSidebar categories={categories} currentSlug={slug} />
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
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} featured />
                    ))}
                </div>
              </section>
            )}

            {/* All Resources */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">All {category.name}</h2>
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
                  <p className="text-gray-500">No resources in this category yet.</p>
                  <Link href="/resources" className="text-[#14B8A7] hover:underline mt-2 inline-block">
                    View all resources
                  </Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
