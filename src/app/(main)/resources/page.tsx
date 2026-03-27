import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ResourceSection } from "@/generated/prisma/enums";
import ResourceCard from "@/components/resources/ResourceCard";
import { FileText, Play, Mail, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Resources | New World Alliances",
  description: "Access documents, videos, and resources for sovereignty, diplomacy, and global cooperation.",
};

export const dynamic = "force-dynamic";

const SECTION_CARDS = [
  {
    slug: "documents",
    label: "Documents",
    icon: FileText,
    color: "#3B82F6",
    description: "PDFs, legal documents, ordinances, and official files",
  },
  {
    slug: "media",
    label: "Media",
    icon: Play,
    color: "#DC2626",
    description: "Videos, audio, podcasts, and images",
  },
  {
    slug: "newsletters",
    label: "Newsletters",
    icon: Mail,
    color: "#F59E0B",
    description: "Periodic updates and insights",
  },
  {
    slug: "help-support",
    label: "Help & Support",
    icon: HelpCircle,
    color: "#84CC16",
    description: "Guides, toolkits, and FAQs",
  },
];

async function getResourcesOverview() {
  const [featuredResources, categories] = await Promise.all([
    prisma.resources.findMany({
      where: { isActive: true, accessLevel: "PUBLIC", featured: true },
      include: { resource_categories: true, resource_tag_rels: { include: { resource_tags: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.resource_categories.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            resources: {
              where: { isActive: true, accessLevel: "PUBLIC" },
            },
          },
        },
      },
    }),
  ]);

  // Group counts by section
  const sectionCounts: Record<string, number> = {};
  for (const cat of categories) {
    if (cat.section) {
      const section = cat.section.toLowerCase().replace("_", "-");
      sectionCounts[section] = (sectionCounts[section] || 0) + cat._count.resources;
    }
  }

  return { featuredResources, sectionCounts };
}

export default async function ResourcesPage() {
  const { featuredResources, sectionCounts } = await getResourcesOverview();

  return (
    <div>
      {/* Section Cards */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Browse by Section</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SECTION_CARDS.map((section) => {
            const Icon = section.icon;
            const count = sectionCounts[section.slug] || 0;

            return (
              <Link
                key={section.slug}
                href={`/resources/${section.slug}`}
                className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border border-transparent hover:border-[#14B8A7]"
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-3"
                  style={{ backgroundColor: `${section.color}15` }}
                >
                  <Icon className="w-6 h-6" style={{ color: section.color }} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{section.label}</h3>
                <p className="text-sm text-gray-500 mb-2">{section.description}</p>
                <span className="text-sm text-[#14B8A7]">{count} resources</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Resources */}
      {featuredResources.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Featured Resources</h2>
            <Link href="/resources/documents" className="text-[#14B8A7] hover:underline text-sm">
              View all
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} featured />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
