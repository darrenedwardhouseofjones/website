"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  MapPinIcon,
  CalendarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ArrowLeftIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";
import { Globe, Droplets, Heart, Home, BookOpen, Zap, Users, AlertTriangle, Building } from "lucide-react";

interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string | null;
  country: string;
  countryCode: string | null;
  region: string | null;
  city: string | null;
  category: string;
  status: string;
  tags: string[];
  progress: number;
  goalAmount: number;
  raisedAmount: number;
  currency: string;
  donorCount: number;
  beneficiaryCount: number;
  volunteerCount: number;
  volunteerNeeded: number;
  staffCount: number;
  organization: string | null;
  organizationType: string | null;
  websiteUrl: string | null;
  donateUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  featured: boolean;
  createdAt: string;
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

const statusLabels: Record<string, { label: string; color: string }> = {
  PLANNING: { label: "Planning", color: "bg-gray-100 text-gray-700" },
  ACTIVE: { label: "Active", color: "bg-green-100 text-green-700" },
  PAUSED: { label: "Paused", color: "bg-yellow-100 text-yellow-700" },
  COMPLETED: { label: "Completed", color: "bg-blue-100 text-blue-700" },
  CANCELLED: { label: "Cancelled", color: "bg-red-100 text-red-700" },
};

export default function ProjectDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProject();
  }, [slug]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data.project);
      } else if (response.status === 404) {
        setError("Project not found");
      } else {
        setError("Failed to load project");
      }
    } catch (err) {
      setError("Failed to load project");
    } finally {
      setIsLoading(false);
    }
  };

  const formatMoney = (cents: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="bg-gray-200 h-64 rounded-xl mb-8"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-8"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h1>
          <p className="text-gray-600 mb-4">The project you're looking for doesn't exist or has been removed.</p>
          <Link href="/projects" className="text-[#14B8A7] hover:underline">
            ← Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const categoryInfo = categoryLabels[project.category] || { label: project.category, icon: Heart };
  const categoryColor = categoryColors[project.category] || "#14B8A7";
  const IconComponent = categoryInfo.icon;
  const statusInfo = statusLabels[project.status] || { label: project.status, color: "bg-gray-100 text-gray-700" };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Image */}
      <div className="relative h-64 md:h-80 lg:h-96 bg-gradient-to-br from-gray-200 to-gray-300">
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-24 h-24 text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-16 relative z-10 pb-16">
        <div className="max-w-4xl mx-auto">
          {/* Back Link */}
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-white hover:text-white/80 mb-4 transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Projects
          </Link>

          {/* Main Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-gray-100">
              {/* Category & Status */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span
                  className="px-3 py-1 text-sm font-semibold rounded-full text-white flex items-center gap-1.5"
                  style={{ backgroundColor: categoryColor }}
                >
                  <IconComponent className="w-4 h-4" />
                  {categoryInfo.label}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusInfo.color}`}>
                  {statusInfo.label}
                </span>
                {project.featured && (
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-yellow-100 text-yellow-700">
                    ⭐ Featured
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {project.title}
              </h1>

              {/* Location & Organization */}
              <div className="flex flex-wrap gap-4 text-gray-600">
                <div className="flex items-center gap-1.5">
                  <MapPinIcon className="w-5 h-5 text-[#14B8A7]" />
                  {project.city && `${project.city}, `}
                  {project.region && `${project.region}, `}
                  {project.country}
                </div>
                {project.organization && (
                  <div className="flex items-center gap-1.5">
                    <Building className="w-5 h-5 text-[#14B8A7]" />
                    {project.organization}
                  </div>
                )}
              </div>
            </div>

            {/* Funding Progress */}
            <div className="p-6 md:p-8 bg-gradient-to-r from-[#14B8A7]/5 to-[#0D9485]/5 border-b border-gray-100">
              <div className="grid md:grid-cols-3 gap-6">
                {/* Progress Bar */}
                <div className="md:col-span-2">
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <span className="text-3xl font-bold text-[#14B8A7]">
                        {formatMoney(project.raisedAmount, project.currency)}
                      </span>
                      <span className="text-gray-500 ml-2">raised</span>
                    </div>
                    <span className="text-gray-500">
                      of {formatMoney(project.goalAmount, project.currency)} goal
                    </span>
                  </div>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14B8A7] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(project.progress, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-sm text-gray-600">
                    <span>{project.progress}% funded</span>
                    <span>{project.donorCount} donors</span>
                  </div>
                </div>

                {/* Donate Button */}
                <div className="flex items-center justify-center">
                  {project.donateUrl ? (
                    <a
                      href={project.donateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-6 bg-[#14B8A7] text-white text-center font-semibold rounded-xl hover:bg-[#0D9485] transition-colors"
                    >
                      Donate Now
                    </a>
                  ) : (
                    <span className="text-gray-500 text-sm">Contact for donation details</span>
                  )}
                </div>
              </div>
            </div>

            {/* Impact Stats */}
            <div className="p-6 md:p-8 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Impact</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <UsersIcon className="w-6 h-6 mx-auto text-[#14B8A7] mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {project.beneficiaryCount.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Beneficiaries</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <CurrencyDollarIcon className="w-6 h-6 mx-auto text-[#14B8A7] mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {project.donorCount.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Donors</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <Users className="w-6 h-6 mx-auto text-[#14B8A7] mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {project.volunteerCount}
                  </div>
                  <div className="text-sm text-gray-500">Volunteers</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <Building className="w-6 h-6 mx-auto text-[#14B8A7] mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {project.staffCount}
                  </div>
                  <div className="text-sm text-gray-500">Staff</div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="p-6 md:p-8 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">About This Project</h2>
              <div className="prose prose-gray max-w-none">
                {project.description.split("\n\n").map((paragraph, i) => (
                  <p key={i} className="text-gray-600 mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Tags */}
            {project.tags.length > 0 && (
              <div className="p-6 md:p-8 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="p-6 md:p-8 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
              <div className="flex flex-wrap gap-6 text-gray-600">
                {project.startDate && (
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-[#14B8A7]" />
                    <span>Started: {formatDate(project.startDate)}</span>
                  </div>
                )}
                {project.endDate && (
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-[#14B8A7]" />
                    <span>Ends: {formatDate(project.endDate)}</span>
                  </div>
                )}
                {!project.startDate && !project.endDate && (
                  <span className="text-gray-500">Ongoing project</span>
                )}
              </div>
            </div>

            {/* External Links */}
            {(project.websiteUrl || project.donateUrl) && (
              <div className="p-6 md:p-8">
                <div className="flex flex-wrap gap-4">
                  {project.websiteUrl && (
                    <a
                      href={project.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 border border-[#14B8A7] text-[#14B8A7] rounded-xl hover:bg-[#14B8A7] hover:text-white transition-colors"
                    >
                      <GlobeAltIcon className="w-5 h-5" />
                      Visit Website
                    </a>
                  )}
                  {project.donateUrl && (
                    <a
                      href={project.donateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#14B8A7] text-white rounded-xl hover:bg-[#0D9485] transition-colors"
                    >
                      <CurrencyDollarIcon className="w-5 h-5" />
                      Donate Now
                    </a>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
}
