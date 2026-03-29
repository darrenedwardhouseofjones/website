"use client";

import { usePathname } from "next/navigation";

const SECTION_CONFIG = {
  documents: {
    label: "Documents",
    bg: "from-[#1E293B] to-[#0F172A]",
    prefix: "Docu",
    accent: "ments",
    color: "#3B82F6",
    description: "PDFs, legal documents, ordinances, and official files.",
  },
  media: {
    label: "Media",
    bg: "from-[#292524] to-[#1C1917]",
    prefix: "Me",
    accent: "dia",
    color: "#DC2626",
    description: "Videos, audio, podcasts, and images.",
  },
  newsletters: {
    label: "Newsletters",
    bg: "from-[#292524] to-[#1C1917]",
    prefix: "News",
    accent: "letters",
    color: "#F59E0B",
    description: "Periodic updates and insights.",
  },
  "help-support": {
    label: "Help & Support",
    bg: "from-[#14532D] to-[#052E16]",
    prefix: "Help & ",
    accent: "Support",
    color: "#84CC16",
    description: "Guides, toolkits, and FAQs.",
  },
  "world-events": {
    label: "World Events",
    bg: "from-[#134E4A] to-[#0A0A1F]",
    prefix: "World ",
    accent: "Events",
    color: "#14B8A7",
    description: "Real-time humanitarian updates from around the globe.",
  },
} as const;

type SectionKey = keyof typeof SECTION_CONFIG;

const ALL_TABS = [
  { slug: "documents", label: "Documents", color: "#3B82F6" },
  { slug: "media", label: "Media", color: "#DC2626" },
  { slug: "newsletters", label: "Newsletters", color: "#F59E0B" },
  { slug: "help-support", label: "Help & Support", color: "#84CC16" },
  { slug: "world-events", label: "World Events", color: "#14B8A7" },
];

export default function SectionHero({ initialSection }: { initialSection?: string | null }) {
  const pathname = usePathname();
  const segments = pathname.replace(/^\/resources\/?/, "").split("/").filter(Boolean);
  const sectionSlug = segments[0] || initialSection || null;

  const section = sectionSlug && sectionSlug in SECTION_CONFIG
    ? SECTION_CONFIG[sectionSlug as SectionKey]
    : null;

  const bg = section?.bg || "from-[#134E4A] to-[#0A0A1F]";

  return (
    <section className={`bg-gradient-to-br ${bg} text-white py-24 lg:py-32`}>
      <div className="container mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 text-center">
          {section ? (
            <>{section.prefix}<span style={{ color: section.color }}>{section.accent}</span></>
          ) : (
            <>Explore Our <span className="text-[#14B8A7]">Resources</span></>
          )}
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto text-center">
          {section?.description || "Access foundational documents, educational media, newsletters, and resources for sovereignty, diplomacy, and global cooperation."}
        </p>
        {/* Tabs */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex gap-1 bg-white/10 backdrop-blur-sm rounded-lg p-1">
            <a
              href="/resources"
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                !sectionSlug
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              All Resources
            </a>
            {ALL_TABS.map((tab) => {
              const isActive = sectionSlug === tab.slug;
              return (
                <a
                  key={tab.slug}
                  href={`/resources/${tab.slug}`}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive ? "text-white" : "text-white/70 hover:text-white hover:bg-white/10"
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
  );
}
