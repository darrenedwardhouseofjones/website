"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPinIcon } from "@heroicons/react/24/outline";

interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string | null;
  country: string;
  category: string;
  progress: number;
  goalAmount: number;
  raisedAmount: number;
  donorCount: number;
  beneficiaryCount: number;
}

interface ProjectsSectionProps {
  title?: string;
  subtitle?: string;
  limit?: number;
}

const categoryLabels: Record<string, string> = {
  FOOD_AID: "Food Aid",
  MEDICAL: "Medical",
  EDUCATION: "Education",
  SHELTER: "Shelter",
  CLEAN_WATER: "Clean Water",
  SOLAR_ENERGY: "Solar Energy",
  HUMANITARIAN: "Humanitarian",
  DEVELOPMENT: "Development",
  DISASTER_RELIEF: "Disaster Relief",
  INFRASTRUCTURE: "Infrastructure",
};

export default function ProjectsSection({
  title = "Humanitarian Projects",
  subtitle = "Support our initiatives and make a real impact around the world",
  limit = 4,
}: ProjectsSectionProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, [limit]);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`/api/projects?limit=${limit}&featured=true`);
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatMoney = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            {title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link href={`/projects/${project.slug}`} className="block group">
                  <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
                    {/* Project Image */}
                    <div className="relative h-48 overflow-hidden bg-gradient-to-br from-[#14B8A7]/20 to-[#0D9485]/20">
                      {project.coverImage ? (
                        <Image
                          src={project.coverImage}
                          alt={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-4xl">🌍</span>
                        </div>
                      )}
                      {/* Category Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-[#14B8A7] rounded-full">
                          {categoryLabels[project.category] || project.category}
                        </span>
                      </div>
                    </div>

                    {/* Project Content */}
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-[#14B8A7] mb-2 group-hover:text-[#0D9485] transition-colors line-clamp-1">
                        {project.title}
                      </h3>

                      {/* Location */}
                      <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
                        <MapPinIcon className="w-4 h-4" />
                        {project.country}
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {project.summary}
                      </p>

                      {/* Progress Bar */}
                      <div className="mb-3">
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
                            className="h-full bg-[#14B8A7] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(project.progress, 100)}%` }}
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
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No projects available at this time.
          </div>
        )}

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-10"
        >
          <Link
            href="/projects"
            className="inline-flex items-center px-8 py-3 rounded-lg font-semibold text-white bg-[#14B8A7] hover:bg-[#0D9485] transition-colors"
          >
            View All Projects
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
