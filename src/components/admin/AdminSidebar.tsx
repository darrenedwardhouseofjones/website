"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  Bars3Icon,
  XMarkIcon,
  EnvelopeIcon,
  CurrencyDollarIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";

interface MenuItem {
  name: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: HomeIcon,
  },
  {
    name: "Content",
    icon: DocumentTextIcon,
    children: [
      { name: "Blog Posts", href: "/admin/content/blog" },
      { name: "Resources", href: "/admin/content/resources" },
      { name: "Projects", href: "/admin/content/projects" },
    ],
  },
  {
    name: "Users",
    icon: UsersIcon,
    children: [
      { name: "All Users", href: "/admin/users" },
      { name: "Roles", href: "/admin/users/roles" },
      { name: "Permissions", href: "/admin/users/permissions" },
    ],
  },
  {
    name: "Donations",
    icon: CurrencyDollarIcon,
    children: [
      { name: "All Donations", href: "/admin/donations" },
      { name: "Payment Settings", href: "/admin/donations/settings" },
    ],
  },
  {
    name: "Ambassadors",
    icon: GlobeAltIcon,
    children: [
      { name: "All Ambassadors", href: "/admin/ambassadors" },
      { name: "Registrations", href: "/admin/ambassadors/registrations" },
      { name: "Packages", href: "/admin/ambassadors/packages" },
      { name: "Pay It Forward Pool", href: "/admin/ambassadors/pool" },
      { name: "Hardship Grants", href: "/admin/ambassadors/hardship" },
      { name: "Promotions", href: "/admin/ambassadors/promotions" },
    ],
  },
  {
    name: "World Events",
    icon: GlobeAltIcon,
    children: [
      { name: "Events Feed", href: "/admin/world-events" },
      { name: "RSS Settings", href: "/admin/world-events/settings" },
    ],
  },
  {
    name: "Analytics",
    icon: ChartBarIcon,
    children: [
      { name: "Overview", href: "/admin/analytics" },
      { name: "Traffic", href: "/admin/analytics/traffic" },
      { name: "Ambassadors", href: "/admin/analytics/ambassadors" },
      { name: "Revenue", href: "/admin/analytics/revenue" },
      { name: "Engagement", href: "/admin/analytics/engagement" },
    ],
  },
  {
    name: "Communications",
    icon: EnvelopeIcon,
    children: [
      { name: "Messages", href: "/admin/communications" },
      { name: "Newsletter", href: "/admin/communications/newsletter" },
    ],
  },
  {
    name: "Settings",
    icon: CogIcon,
    children: [
      { name: "Site Settings", href: "/admin/settings" },
      { name: "Appearance", href: "/admin/settings/appearance" },
      { name: "Email Templates", href: "/admin/settings/email-templates" },
      { name: "Content Pages", href: "/admin/settings/content-pages" },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>(["Content", "Users", "Donations", "Ambassadors", "World Events", "Analytics"]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleExpanded = (name: string) => {
    setExpandedItems((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const isExpanded = (name: string) => expandedItems.includes(name);

  const isActive = (href?: string) => {
    if (!href) return false;
    return pathname === href || (href !== "/admin" && pathname.startsWith(href));
  };

  const renderIcon = (Icon: React.ComponentType<{ className?: string }> | undefined) => {
    if (!Icon) return null;
    return <Icon className="w-5 h-5 mr-3" />;
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed bottom-4 right-4 z-50 bg-[#14B8A7] text-white p-3 rounded-full shadow-lg"
      >
        {isMobileMenuOpen ? (
          <XMarkIcon className="w-6 h-6" />
        ) : (
          <Bars3Icon className="w-6 h-6" />
        )}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Light theme matching site colors */}
      <aside
        className={`fixed left-0 top-14 h-[calc(100vh-3.5rem)] z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="h-full overflow-y-auto py-6">
          <nav className="px-3 space-y-1">
            {menuItems.map((item) => (
              <div key={item.name}>
                {item.children ? (
                  // Parent with children (collapsible)
                  <>
                    <button
                      onClick={() => toggleExpanded(item.name)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                        ${
                          isExpanded(item.name)
                            ? "bg-[#14B8A7]/20 text-[#14B8A7]"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                      <div className="flex items-center">
                        {renderIcon(item.icon)}
                        {item.name}
                      </div>
                      {isExpanded(item.name) ? (
                        <ChevronDownIcon className="w-4 h-4" />
                      ) : (
                        <ChevronRightIcon className="w-4 h-4" />
                      )}
                    </button>
                    {/* Submenu */}
                    {isExpanded(item.name) && (
                      <div className="ml-8 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href!}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-lg text-sm transition-colors
                              ${
                                isActive(child.href)
                                  ? "bg-[#14B8A7] text-white"
                                  : "text-gray-600 hover:text-[#14B8A7] hover:bg-gray-100"
                              }`}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  // Direct link (no children)
                  <Link
                    href={item.href!}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${
                        isActive(item.href)
                          ? "bg-[#14B8A7] text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                  >
                    {renderIcon(item.icon)}
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
