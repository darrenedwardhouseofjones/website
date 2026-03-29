import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ResourceSection } from "@/generated/prisma/enums";
import SectionHero from "@/components/resources/SectionHero";
import SectionSidebar from "@/components/resources/SectionSidebar";

export const metadata: Metadata = {
  title: "Resources | New World Alliances",
  description: "Access documents, videos, and resources for sovereignty, diplomacy, and global cooperation.",
};

// Section configuration (used for sidebar)
export const SECTION_CONFIG = {
  DOCUMENTS: {
    label: "Documents",
    slug: "documents",
    icon: "FileText",
    description: "PDFs, legal documents, ordinances, and official files",
    color: "#3B82F6",
  },
  MEDIA: {
    label: "Media",
    slug: "media",
    icon: "Play",
    description: "Videos, audio, podcasts, and images",
    color: "#DC2626",
  },
  NEWSLETTERS: {
    label: "Newsletters",
    slug: "newsletters",
    icon: "Mail",
    description: "Periodic updates and insights",
    color: "#F59E0B",
  },
  HELP_SUPPORT: {
    label: "Help & Support",
    slug: "help-support",
    icon: "HelpCircle",
    description: "Guides, toolkits, and FAQs",
    color: "#84CC16",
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

  // Determine current section from URL path via middleware header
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

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero - client component reads URL directly for correct section on navigation */}
      <SectionHero initialSection={currentSection} />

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
