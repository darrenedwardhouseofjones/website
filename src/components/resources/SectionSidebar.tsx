import Link from "next/link";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
  _count?: {
    resources: number;
  };
}

interface SectionSidebarProps {
  categories: Category[];
  currentSection: string;
  selectedCategory?: string | null;
}

export default function SectionSidebar({
  categories,
  currentSection,
  selectedCategory,
}: SectionSidebarProps) {
  const totalResources = categories.reduce(
    (sum, cat) => sum + (cat._count?.resources || 0),
    0
  );

  return (
    <aside className="sticky top-36 bg-white rounded-xl shadow-sm p-4">
      <h3 className="text-xs font-semibold uppercase text-gray-500 mb-3">
        Categories
      </h3>
      <nav>
        <ul className="space-y-1">
          {/* All link */}
          <li>
            <Link
              href={`/resources/${currentSection}`}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                !selectedCategory
                  ? "bg-[#14B8A7] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <span>All {currentSection.replace("-", " & ")}</span>
              <span
                className={cn(
                  "text-xs",
                  !selectedCategory ? "text-white/80" : "text-gray-400"
                )}
              >
                {totalResources}
              </span>
            </Link>
          </li>

          {/* Category links */}
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/resources/${currentSection}/${category.slug}`}
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                  selectedCategory === category.slug
                    ? "bg-[#14B8A7] text-white"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                <div className="flex items-center gap-2">
                  {category.color && (
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                  )}
                  <span>{category.name}</span>
                </div>
                <span
                  className={cn(
                    "text-xs",
                    selectedCategory === category.slug
                      ? "text-white/80"
                      : "text-gray-400"
                  )}
                >
                  {category._count?.resources || 0}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Access Legend */}
      <div className="mt-6 pt-4 border-t">
        <h3 className="text-xs font-semibold uppercase text-gray-500 mb-3">
          Access Levels
        </h3>
        <div className="space-y-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>Public - Available to all</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Registered - Login required</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span>Members - Membership required</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
