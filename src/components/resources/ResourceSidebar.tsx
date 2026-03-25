"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileTextIcon,
  VideoIcon,
  HeadphonesIcon,
  ImageIcon,
  BookOpenIcon,
  LinkIcon,
  HelpCircleIcon,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
  _count?: { resources: number };
}

interface ResourceSidebarProps {
  categories: Category[];
  currentSlug?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  FileText: FileTextIcon,
  Video: VideoIcon,
  Headphones: HeadphonesIcon,
  Image: ImageIcon,
  BookOpen: BookOpenIcon,
  Link: LinkIcon,
  HelpCircle: HelpCircleIcon,
};

export default function ResourceSidebar({ categories, currentSlug }: ResourceSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-20 bg-white rounded-xl shadow-sm p-4">
      <nav>
        <h3 className="text-xs font-semibold uppercase text-gray-500 mb-3 px-2">Categories</h3>
        <ul className="space-y-1">
          <li>
            <Link
              href="/resources"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/resources"
                  ? "bg-[#14B8A7] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <FileTextIcon className="w-4 h-4" />
              <span>All Resources</span>
            </Link>
          </li>
          {categories.map((category) => {
            const IconComponent = category.icon ? iconMap[category.icon] || FileTextIcon : FileTextIcon;
            const isActive = currentSlug === category.slug || pathname === `/resources/${category.slug}`;

            return (
              <li key={category.id}>
                <Link
                  href={`/resources/${category.slug}`}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#14B8A7] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <IconComponent
                    className="w-4 h-4"
                    style={{ color: isActive ? "white" : category.color || undefined }}
                  />
                  <span>{category.name}</span>
                  {category._count && (
                    <span className="ml-auto text-xs text-gray-400">{category._count.resources}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Access Info */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-xs font-semibold uppercase text-gray-500 mb-3 px-2">Access Levels</h3>
        <div className="px-2 space-y-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span>Public - Available to all</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span>Registered - Login required</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
            <span>Member - Membership required</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
