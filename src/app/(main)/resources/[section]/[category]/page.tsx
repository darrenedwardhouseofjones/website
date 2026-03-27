import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ResourceSection } from "@/generated/prisma/enums";
import ResourceCard from "@/components/resources/ResourceCard";
import { SECTION_CONFIG } from "../../layout";

interface Props {
  params: Promise<{ section: string; category: string }>;
}

export const dynamic = "force-dynamic";

// Map section slugs to enum values
const sectionMap: Record<string, ResourceSection> = {
  documents: ResourceSection.DOCUMENTS,
  media: ResourceSection.MEDIA,
  newsletters: ResourceSection.NEWSLETTERS,
  "help-support": ResourceSection.HELP_SUPPORT,
};

async function getCategoryData(sectionSlug: string, categorySlug: string) {
  const section = sectionMap[sectionSlug];
  if (!section) return null;

  const [category, resources] = await Promise.all([
    prisma.resource_categories.findFirst({
      where: {
        slug: categorySlug,
        section,
        isActive: true,
      },
    }),
    prisma.resources.findMany({
      where: {
        isActive: true,
        accessLevel: "PUBLIC",
        resource_categories: { slug: categorySlug, section },
      },
      include: {
        resource_categories: true,
        resource_tag_rels: { include: { resource_tags: true } },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    })
  ]);

  return { category, resources, section };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, category } = await params;
  const data = await getCategoryData(section, category);

  if (!data?.category) {
    return { title: "Category Not Found" };
  }

  return {
    title: `${data.category.name} | Resources | New World Alliances`,
    description: data.category.description || `Browse ${data.category.name} resources`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { section: sectionSlug, category: categorySlug } = await params;
  const data = await getCategoryData(sectionSlug, categorySlug);

  if (!data?.category) {
    notFound();
  }

  const { category, resources, section: _section } = data;
  const sectionConfig = Object.values(SECTION_CONFIG).find(
    (s) => s.slug === sectionSlug
  );

  const featuredResources = resources.filter((r) => r.featured);
  const regularResources = resources.filter((r) => !r.featured);

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/resources" className="hover:text-[#14B8A7]">
          Resources
        </Link>
        <span>/</span>
        <Link
          href={`/resources/${sectionSlug}`}
          className="hover:text-[#14B8A7]"
        >
          {sectionConfig?.label || sectionSlug}
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{category.name}</span>
      </nav>

      {/* Category Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{category.name}</h2>
        {category.description && (
          <p className="text-gray-600">{category.description}</p>
        )}
      </div>

      {/* Featured Resources */}
      {featuredResources.length > 0 && (
        <section className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Featured</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {featuredResources.slice(0, 2).map((resource) => (
              <ResourceCard key={resource.id} resource={resource} featured />
            ))}
          </div>
        </section>
      )}

      {/* All Resources */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            All {category.name}
          </h3>
          <span className="text-sm text-gray-500">{resources.length} items</span>
        </div>

        {regularResources.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {regularResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        ) : featuredResources.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-500">No resources in this category yet.</p>
            <Link
              href={`/resources/${sectionSlug}`}
              className="text-[#14B8A7] hover:underline mt-2 inline-block"
            >
              Browse all {sectionConfig?.label || sectionSlug}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
