"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDownIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  NewspaperIcon,
  DocumentCheckIcon,
  ArrowPathIcon,
  BuildingOfficeIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Scroll: DocumentTextIcon,
  FileWarning: ExclamationTriangleIcon,
  Globe: GlobeAltIcon,
  Shield: ShieldCheckIcon,
  Mail: NewspaperIcon,
  FileCheck: DocumentCheckIcon,
  RefreshCw: ArrowPathIcon,
  Building: BuildingOfficeIcon,
  HelpCircle: QuestionMarkCircleIcon,
};

interface ResourcesDropdownProps {
  isScrolled: boolean;
  onNavigate?: () => void;
}

export default function ResourcesDropdown({ isScrolled, onNavigate }: ResourcesDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch categories when dropdown opens
  useEffect(() => {
    if (isOpen && categories.length === 0) {
      setIsLoading(true);
      fetch("/api/resources/categories")
        .then((res) => res.json())
        .then((data) => {
          setCategories(data.categories || []);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, categories.length]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavigate = () => {
    setIsOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        className={`flex items-center gap-1 font-medium transition-colors hover:text-[#14B8A7] ${
          isScrolled ? "text-gray-700" : "text-white"
        }`}
      >
        Resources
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            onMouseLeave={() => setIsOpen(false)}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
          >
            {/* All Resources Link */}
            <Link
              href="/resources"
              onClick={handleNavigate}
              className="block px-4 py-3 font-medium text-gray-900 hover:bg-gray-50 border-b border-gray-100"
            >
              All Resources
            </Link>

            {/* Categories */}
            <div className="py-2 max-h-80 overflow-y-auto">
              {isLoading ? (
                <div className="px-4 py-3 text-gray-500 text-sm">Loading...</div>
              ) : categories.length > 0 ? (
                categories.map((category) => {
                  const IconComponent = category.icon ? iconMap[category.icon] : DocumentTextIcon;
                  return (
                    <Link
                      key={category.id}
                      href={`/resources?category=${category.slug}`}
                      onClick={handleNavigate}
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${category.color || "#14B8A7"}15` }}
                      >
                        {IconComponent && (
                          <IconComponent
                            className="w-4 h-4"
                            style={{ color: category.color || "#14B8A7" }}
                          />
                        )}
                      </div>
                      <span className="text-sm font-medium">{category.name}</span>
                    </Link>
                  );
                })
              ) : (
                <div className="px-4 py-3 text-gray-500 text-sm">No categories found</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
