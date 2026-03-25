"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Play, Mail, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResourcesTabsProps {
  currentSection: string | null;
}

const TABS = [
  {
    slug: "documents",
    label: "Documents",
    icon: FileText,
    color: "#3B82F6",
  },
  {
    slug: "media",
    label: "Media",
    icon: Play,
    color: "#DC2626",
  },
  {
    slug: "newsletters",
    label: "Newsletters",
    icon: Mail,
    color: "#F59E0B",
  },
  {
    slug: "help-support",
    label: "Help & Support",
    icon: HelpCircle,
    color: "#84CC16",
  },
];

export default function ResourcesTabs({ currentSection }: ResourcesTabsProps) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 py-2 overflow-x-auto">
      {/* All Resources Tab */}
      <Link
        href="/resources"
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
          !currentSection
            ? "bg-[#14B8A7] text-white"
            : "text-gray-600 hover:bg-gray-100"
        )}
      >
        All Resources
      </Link>

      {/* Section Tabs */}
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentSection === tab.slug;

        return (
          <Link
            key={tab.slug}
            href={`/resources/${tab.slug}`}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
              isActive
                ? "bg-[#14B8A7] text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
            style={isActive ? { backgroundColor: tab.color } : undefined}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
