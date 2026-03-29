"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPinIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Globe, Droplets, Heart, Home, BookOpen, Zap, Users, AlertTriangle } from "lucide-react";

interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string | null;
  country: string;
  region: string | null;
  category: string;
  status: string;
  progress: number;
  goalAmount: number;
  raisedAmount: number;
  donorCount: number;
  beneficiaryCount: number;
  organization: string | null;
}

const categoryLabels: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  FOOD_AID: { label: "Food Aid", icon: Heart },
  MEDICAL: { label: "Medical", icon: Heart },
  EDUCATION: { label: "Education", icon: BookOpen },
  SHELTER: { label: "Shelter", icon: Home },
  CLEAN_WATER: { label: "Clean Water", icon: Droplets },
  SOLAR_ENERGY: { label: "Solar Energy", icon: Zap },
  HUMANITARIAN: { label: "Humanitarian", icon: Users },
  DEVELOPMENT: { label: "Development", icon: Globe },
  DISASTER_RELIEF: { label: "Disaster Relief", icon: AlertTriangle },
  INFRASTRUCTURE: { label: "Infrastructure", icon: Home },
};

const categoryColors: Record<string, string> = {
  FOOD_AID: "#F97316",
  MEDICAL: "#EF4444",
  EDUCATION: "#8B5CF6",
  SHELTER: "#3B82F6",
  CLEAN_WATER: "#06B6D4",
  SOLAR_ENERGY: "#F59E0B",
  HUMANITARIAN: "#14B8A7",
  DEVELOPMENT: "#10B981",
  DISASTER_RELIEF: "#EC4899",
  INFRASTRUCTURE: "#6366F1",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchProjects();
  }, [pagination.page, selectedCategory]);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", pagination.limit.toString());
      if (selectedCategory) params.set("category", selectedCategory);
      if (search) params.set("search", search);

      const response = await fetch(`/api/projects?${params}`);
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects);
        setPagination((p) => ({ ...p, total: data.pagination.total, totalPages: data.pagination.totalPages }));
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((p) => ({ ...p, page: 1 }));
    fetchProjects();
  };

  const formatMoney = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const categories = Object.keys(categoryLabels);

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#14532D] to-[#052E16] text-white py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-2xl md:text-3xl font-bold mb-4">
              Humanitarian <span className="text-[#84CC16]">Projects</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Supporting communities worldwide through sustainable development, disaster relief, and humanitarian aid.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search projects by title, country, or organization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-[#14B8A7] text-white rounded-xl hover:bg-[#0D9485] transition-colors"
            >
              Search
            </button>
          </form>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setSelectedCategory(null); setPagination((p) => ({ ...p, page: 1 })); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory
                  ? "bg-[#14B8A7] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All Projects
            </button>
            {categories.map((cat) => {
              const IconComponent = categoryLabels[cat]?.icon || Heart;
              const color = categoryColors[cat] || "#14B8A7";
              return (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setPagination((p) => ({ ...p, page: 1 })); }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    selectedCategory === cat
                      ? "text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  style={selectedCategory === cat ? { backgroundColor: color } : {}}
                >
                  <IconComponent className="w-4 h-4" />
                  {categoryLabels[cat]?.label || cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6 text-gray-600">
          {pagination.total} {pagination.total === 1 ? "project" : "projects"} found
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : projects.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => {
              const categoryInfo = categoryLabels[project.category] || { label: project.category, icon: Heart };
              const categoryColor = categoryColors[project.category] || "#14B8A7";
              const IconComponent = categoryInfo.icon;

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                >
                  <Link href={`/projects/${project.slug}`} className="block group h-full">
                    <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow border border-gray-100 h-full flex flex-col">
                      {/* Project Image */}
                      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                        {project.coverImage ? (
                          <Image
                            src={project.coverImage}
                            alt={project.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Globe className="w-16 h-16 text-gray-300" />
                          </div>
                        )}
                        {/* Category Badge */}
                        <div className="absolute top-3 left-3">
                          <span
                            className="px-3 py-1 text-xs font-semibold rounded-full text-white flex items-center gap-1"
                            style={{ backgroundColor: categoryColor }}
                          >
                            <IconComponent className="w-3 h-3" />
                            {categoryInfo.label}
                          </span>
                        </div>
                      </div>

                      {/* Project Content */}
                      <div className="p-5 flex-1 flex flex-col">
                        {/* Location */}
                        <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
                          <MapPinIcon className="w-4 h-4" />
                          {project.country}
                          {project.region && <span className="text-gray-400">• {project.region}</span>}
                        </div>

                        <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-[#14B8A7] transition-colors line-clamp-2">
                          {project.title}
                        </h3>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">
                          {project.summary}
                        </p>

                        {/* Progress Bar */}
                        <div className="mt-auto">
                          <div className="mb-2">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-[#14B8A7] font-semibold">
                                {formatMoney(project.raisedAmount)}
                              </span>
                              <span className="text-gray-500">
                                of {formatMoney(project.goalAmount)}
                              </span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${Math.min(project.progress, 100)}%`,
                                  backgroundColor: categoryColor,
                                }}
                              />
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="flex justify-between items-center text-sm text-gray-500">
                            <span className="font-medium">{project.progress}% funded</span>
                            <span>{project.donorCount} donors</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No projects found matching your criteria.</p>
            <button
              onClick={() => { setSearch(""); setSelectedCategory(null); fetchProjects(); }}
              className="mt-4 text-[#14B8A7] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-12">
            <button
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
