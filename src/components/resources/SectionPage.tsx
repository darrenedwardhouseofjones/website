import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ResourceSection } from "@/generated/prisma/enums";
import ResourceCard from "./ResourceCard";

interface SectionPageProps {
  section: ResourceSection;
  sectionConfig: {
    label: string;
    slug: string;
    description: string;
    color: string;
  };
}

export async function SectionPage({ section, sectionConfig }: SectionPageProps) {
  const [resources, categories] = await Promise.all([
    prisma.resources.findMany({
      where: {
        isActive: true,
        accessLevel: "PUBLIC",
        resource_categories: { is: { section } },
      },
      include: {
        resource_categories: true,
        resource_tag_rels: { include: { resource_tags: true } },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 24,
    }),
    prisma.resource_categories.findMany({
      where: {
        isActive: true,
        section,
      },
      include: {
        _count: {
          select: {
            resources: {
              where: { isActive: true, accessLevel: "PUBLIC" },
            },
          },
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const featuredResources = resources.filter((r) => r.featured);
  const regularResources = resources.filter((r) => !r.featured);

  return (
    <div>
      {/* Section Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{sectionConfig.label}</h2>
        <p className="text-gray-600">{sectionConfig.description}</p>
      </div>

      {/* Quick Category Links */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/resources/${sectionConfig.slug}/${cat.slug}`}
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-[#14B8A7] hover:text-[#14B8A7] transition-colors"
            >
              {cat.name}
              <span className="ml-1.5 text-gray-400">({cat._count.resources})</span>
            </Link>
          ))}
        </div>
      )}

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
            All {sectionConfig.label}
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
            <p className="text-gray-500">No resources available in this section yet.</p>
            <Link href="/resources" className="text-[#14B8A7] hover:underline mt-2 inline-block">
              Browse all resources
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
