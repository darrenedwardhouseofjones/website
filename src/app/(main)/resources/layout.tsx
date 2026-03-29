import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ResourceSection } from "@/generated/prisma/enums";
import ResourcesTabs from "@/components/resources/ResourcesTabs";
import SectionSidebar from "@/components/resources/SectionSidebar";

export const metadata: Metadata = {
  title: "Resources | New World Alliances",
  description: "Access documents, videos, and resources for sovereignty, diplomacy, and global cooperation.",
};

// Section configuration
export const SECTION_CONFIG = {
  DOCUMENTS: {
    label: "Documents",
    slug: "documents",
    icon: "FileText",
    description: "PDFs, legal documents, ordinances, and official files",
    color: "#3B82F6",
    heroBg: "from-[#1E293B] to-[#0F172A]",
    heroPrefix: "Docu",
    heroAccent: "ments",
  },
  MEDIA: {
    label: "Media",
    slug: "media",
    icon: "Play",
    description: "Videos, audio, podcasts, and images",
    color: "#DC2626",
    heroBg: "from-[#292524] to-[#1C1917]",
    heroPrefix: "Me",
    heroAccent: "dia",
  },
  NEWSLETTERS: {
    label: "Newsletters",
    slug: "newsletters",
    icon: "Mail",
    description: "Periodic updates and insights",
    color: "#F59E0B",
    heroBg: "from-[#292524] to-[#1C1917]",
    heroPrefix: "News",
    heroAccent: "letters",
  },
  HELP_SUPPORT: {
    label: "Help & Support",
    slug: "help-support",
    icon: "HelpCircle",
    description: "Guides, toolkits, and FAQs",
    color: "#84CC16",
    heroBg: "from-[#14532D] to-[#052E16]",
    heroPrefix: "Help & ",
    heroAccent: "Support",
  },
} as const;

export type SectionSlug = keyof typeof SECTION_CONFIG;

// Get categories for a specific section
async function getCategoriesForSection(section: ResourceSection) {
  return prisma.resource_categories.findMany({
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
  });
}

// Map section slugs to enum values
const slugToEnum: Record<string, ResourceSection> = {
  documents: ResourceSection.DOCUMENTS,
  media: ResourceSection.MEDIA,
  newsletters: ResourceSection.NEWSLETTERS,
  "help-support": ResourceSection.HELP_SUPPORT,
};

export default async function ResourcesLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ section?: string[] }>;
}) {
  const { section } = await params;
  const pathSegments = section || [];

  // Determine current section from URL path
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const urlSegments = pathname.replace(/^\/resources\/?/, "").split("/").filter(Boolean);
  const currentSection = urlSegments[0] || pathSegments[0] || null;
  const currentCategory = urlSegments[1] || pathSegments[1] || null;

  // Check if this is a resource detail page (section === "resource")
  const isResourceDetail = currentSection === "resource";

  // Get categories for sidebar based on current section
  let sidebarCategories: Awaited<ReturnType<typeof getCategoriesForSection>> = [];

  if (currentSection && currentSection in slugToEnum) {
    const sectionKey = slugToEnum[currentSection];
    sidebarCategories = await getCategoriesForSection(sectionKey);
  }

  // Determine if sidebar should be shown
  const showSidebar = currentSection &&
    !isResourceDetail &&
    sidebarCategories.length > 0;

  // Get hero style for current section
  const activeSection = currentSection && currentSection in slugToEnum
    ? SECTION_CONFIG[slugToEnum[currentSection] as keyof typeof SECTION_CONFIG]
    : null;
  const heroBg = activeSection?.heroBg || "from-[#134E4A] to-[#0A0A1F]";

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero with integrated tabs */}
      <section className={`bg-gradient-to-br ${heroBg} text-white py-24 lg:py-32`}>
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold mb-4 text-center">
            {activeSection ? (
              <>{activeSection.heroPrefix}<span style={{ color: activeSection.color }}>{activeSection.heroAccent}</span></>
            ) : (
              <>Explore Our <span className="text-[#14B8A7]">Resources</span></>
            )}
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto text-center">
            {activeSection?.description || "Access foundational documents, educational media, newsletters, and resources for sovereignty, diplomacy, and global cooperation."}
          </p>
          {/* Tabs integrated into hero */}
          <div className="mt-8 flex justify-center">
            <div className="inline-flex gap-1 bg-white/10 backdrop-blur-sm rounded-lg p-1">
              <a
                href="/resources"
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                  !currentSection
                    ? "bg-white/20 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                All Resources
              </a>
              {Object.values(SECTION_CONFIG).map((tab) => {
                const isActive = currentSection === tab.slug;
                return (
                  <a
                    key={tab.slug}
                    href={`/resources/${tab.slug}`}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? "text-white"
                        : "text-white/70 hover:text-white hover:bg-white/10"
                    }`}
                    style={isActive ? { backgroundColor: tab.color } : undefined}
                  >
                    {tab.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - only show when in a section with categories */}
          {showSidebar && (
            <div className="lg:w-64 shrink-0">
              <SectionSidebar
                categories={sidebarCategories}
                currentSection={currentSection}
                selectedCategory={currentCategory}
              />
            </div>
          )}

          {/* Main Content */}
          <div className={showSidebar ? "flex-1" : "w-full"}>{children}</div>
        </div>
      </div>
    </main>
  );
}
