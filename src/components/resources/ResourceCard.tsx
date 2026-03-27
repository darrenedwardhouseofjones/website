"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileTextIcon,
  VideoIcon,
  HeadphonesIcon,
  ImageIcon,
  BookOpenIcon,
  LinkIcon,
  DownloadIcon,
  LockIcon,
  CalendarIcon,
  ClockIcon,
} from "lucide-react";

interface Resource {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  type: string;
  resource_categories: { name: string; slug: string } | null;
  thumbnailPath: string | null;
  author: string | null;
  publishedAt: Date | null;
  featured: boolean;
  viewCount: number;
  downloadCount: number;
  hasFile?: boolean;
  fileName?: string | null;
  fileType?: string | null;
  fileSize?: number | null;
  externalUrl?: string | null;
  duration?: number | null;
  resource_tag_rels: { resource_tags: { name: string } }[];
  accessLevel?: string;
}

interface ResourceCardProps {
  resource: Resource;
  featured?: boolean;
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  DOCUMENT: FileTextIcon,
  VIDEO: VideoIcon,
  AUDIO: HeadphonesIcon,
  IMAGE: ImageIcon,
  ARTICLE: BookOpenIcon,
  EXTERNAL: LinkIcon,
};

const typeColors: Record<string, string> = {
  DOCUMENT: "bg-blue-100 text-blue-600",
  VIDEO: "bg-red-100 text-red-600",
  AUDIO: "bg-purple-100 text-purple-600",
  IMAGE: "bg-green-100 text-green-600",
  ARTICLE: "bg-orange-100 text-orange-600",
  EXTERNAL: "bg-gray-100 text-gray-600",
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getFileExtension(filename: string | null | undefined): string {
  if (!filename) return "";
  return filename.split(".").pop()?.toUpperCase() || "";
}

export default function ResourceCard({ resource, featured = false }: ResourceCardProps) {
  const IconComponent = typeIcons[resource.type] || FileTextIcon;
  const isLocked = resource.accessLevel && resource.accessLevel !== "PUBLIC";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={`group bg-white rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden ${
        featured ? "md:flex" : ""
      }`}
    >
      {/* Thumbnail/Icon Area */}
      <div
        className={`relative ${
          featured ? "md:w-48 lg:w-64 shrink-0" : "h-40"
        } bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center`}
      >
        {resource.thumbnailPath ? (
          <img
            src={resource.thumbnailPath}
            alt={resource.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <IconComponent className="w-12 h-12 text-gray-400" />
        )}

        {/* Type Badge */}
        <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${typeColors[resource.type]}`}>
          {resource.type}
        </div>

        {/* Duration for video/audio */}
        {resource.duration && (
          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-0.5 rounded text-xs flex items-center gap-1">
            <ClockIcon className="w-3 h-3" />
            {formatDuration(resource.duration)}
          </div>
        )}

        {/* Lock overlay */}
        {isLocked && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <LockIcon className="w-8 h-8 text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1">
        {/* Category */}
        {resource.resource_categories && (
          <Link
            href={`/resources/${resource.resource_categories.slug}`}
            className="text-xs text-[#14B8A7] font-medium hover:underline"
          >
            {resource.resource_categories.name}
          </Link>
        )}

        {/* Title */}
        <Link href={`/resources/resource/${resource.slug}`}>
          <h3 className="font-semibold text-gray-900 mt-1 group-hover:text-[#14B8A7] transition-colors line-clamp-2">
            {resource.title}
          </h3>
        </Link>

        {/* Description */}
        {resource.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{resource.description}</p>
        )}

        {/* Meta Info */}
        <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
          {resource.author && <span>{resource.author}</span>}
          {resource.publishedAt && (
            <span className="flex items-center gap-1">
              <CalendarIcon className="w-3 h-3" />
              {formatDate(resource.publishedAt)}
            </span>
          )}
        </div>

        {/* File Info */}
        {resource.hasFile && (
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
            <span className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">
              {getFileExtension(resource.fileName)}
            </span>
            {resource.fileSize && <span>{formatBytes(resource.fileSize)}</span>}
          </div>
        )}

        {/* Tags */}
        {resource.resource_tag_rels.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {resource.resource_tag_rels.slice(0, 3).map((t) => (
              <span key={t.resource_tags.name} className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                {t.resource_tags.name}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
          <span>{resource.viewCount} views</span>
          {resource.downloadCount > 0 && <span>{resource.downloadCount} downloads</span>}
        </div>
      </div>
    </motion.div>
  );
}
