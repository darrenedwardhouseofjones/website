"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDownIcon,
  DocumentTextIcon,
  PlayCircleIcon,
  NewspaperIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { FileText, Play, Mail, HelpCircle, Globe } from "lucide-react";

// Section configuration
const SECTIONS = [
  {
    slug: "documents",
    label: "Documents",
    description: "PDFs, legal documents, ordinances",
    icon: FileText,
    color: "#3B82F6",
  },
  {
    slug: "media",
    label: "Media",
    description: "Videos, audio, podcasts",
    icon: Play,
    color: "#DC2626",
  },
  {
    slug: "newsletters",
    label: "Newsletters",
    description: "Periodic updates and insights",
    icon: Mail,
    color: "#F59E0B",
  },
  {
    slug: "world-events",
    label: "World Events",
    description: "Global humanitarian updates",
    icon: Globe,
    color: "#14B8A7",
  },
  {
    slug: "help-support",
    label: "Help & Support",
    description: "Guides, toolkits, FAQs",
    icon: HelpCircle,
    color: "#84CC16",
  },
];

interface ResourcesDropdownProps {
  isScrolled: boolean;
  onNavigate?: () => void;
}

export default function ResourcesDropdown({ isScrolled, onNavigate }: ResourcesDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
        className={`flex items-center gap-1 font-medium transition-colors ${
          isScrolled
            ? "text-gray-700 hover:text-[#14B8A7]"
            : "text-white hover:text-white/70"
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
            className="absolute top-full right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
          >
            {/* All Resources Link */}
            <Link
              href="/resources"
              onClick={handleNavigate}
              className="block px-4 py-3 font-medium text-gray-900 hover:bg-gray-50 border-b border-gray-100"
            >
              All Resources
            </Link>

            {/* Sections */}
            <div className="py-2">
              {SECTIONS.map((section) => {
                const IconComponent = section.icon;
                return (
                  <Link
                    key={section.slug}
                    href={`/resources/${section.slug}`}
                    onClick={handleNavigate}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${section.color}15` }}
                    >
                      <IconComponent
                        className="w-5 h-5"
                        style={{ color: section.color }}
                      />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-900 block">
                        {section.label}
                      </span>
                      <span className="text-xs text-gray-500">{section.description}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
