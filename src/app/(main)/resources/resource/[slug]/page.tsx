import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ResourceSection } from "@/generated/prisma/enums";
import { DownloadIcon, ExternalLinkIcon, CalendarIcon, UserIcon, EyeIcon, FileTextIcon, VideoIcon, HeadphonesIcon, ImageIcon, BookOpenIcon, LockIcon, ShareIcon } from "lucide-react";
import { SECTION_CONFIG } from "../../layout";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  DOCUMENT: FileTextIcon,
  VIDEO: VideoIcon,
  AUDIO: HeadphonesIcon,
  IMAGE: ImageIcon,
  ARTICLE: BookOpenIcon,
  EXTERNAL: ExternalLinkIcon,
};

// Map section enum to slug
const sectionSlugMap: Record<ResourceSection, string> = {
  DOCUMENTS: "documents",
  MEDIA: "media",
  NEWSLETTERS: "newsletters",
  HELP_SUPPORT: "help-support",
};

async function getResource(slug: string) {
  return prisma.resources.findUnique({
    where: { slug, isActive: true },
    include: {
      resource_categories: true,
      resource_tag_rels: { include: { resource_tags: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResource(slug);
  if (!resource) return { title: "Resource Not Found" };

  return {
    title: `${resource.title} | Resources | New World Alliances`,
    description: resource.description || resource.title,
  };
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;
  const resource = await getResource(slug);

  if (!resource) {
    notFound();
  }

  // Increment view count (fire and forget)
  prisma.resources.update({
    where: { id: resource.id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  const IconComponent = iconMap[resource.type] || FileTextIcon;
  const isLocked = resource.accessLevel !== "PUBLIC";

  // Get section info for breadcrumb
  const sectionSlug = resource.resource_categories?.section
    ? sectionSlugMap[resource.resource_categories.section as ResourceSection]
    : "documents";
  const sectionConfig = Object.values(SECTION_CONFIG).find(
    (s) => s.slug === sectionSlug
  );

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/resources" className="hover:text-[#14B8A7]">
          Resources
        </Link>
        <span>/</span>
        {sectionConfig && (
          <>
            <Link
              href={`/resources/${sectionSlug}`}
              className="hover:text-[#14B8A7]"
            >
              {sectionConfig.label}
            </Link>
            <span>/</span>
          </>
        )}
        {resource.resource_categories && (
          <>
            <Link
              href={`/resources/${sectionSlug}/${resource.resource_categories.slug}`}
              className="hover:text-[#14B8A7]"
            >
              {resource.resource_categories.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-900 font-medium truncate max-w-[200px]">
          {resource.title}
        </span>
      </nav>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 md:p-8 mb-6">
        {/* Type Badge */}
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14B8A7]/10 text-[#14B8A7] text-sm font-medium">
            <IconComponent className="w-4 h-4" />
            {resource.type}
          </span>
          {isLocked && (
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
              <LockIcon className="w-4 h-4" />
              Login Required
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">{resource.title}</h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
          {resource.author && (
            <span className="flex items-center gap-1">
              <UserIcon className="w-4 h-4" />
              {resource.author}
            </span>
          )}
          {resource.publishedAt && (
            <span className="flex items-center gap-1">
              <CalendarIcon className="w-4 h-4" />
              {formatDate(resource.publishedAt)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <EyeIcon className="w-4 h-4" />
            {resource.viewCount} views
          </span>
        </div>

        {/* Description */}
        {resource.description && (
          <p className="text-gray-600 mb-6">{resource.description}</p>
        )}

        {/* Tags */}
        {resource.resource_tag_rels.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {resource.resource_tag_rels.map((t) => (
              <span
                key={t.resource_tags.id}
                className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600"
              >
                {t.resource_tags.name}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          {resource.filePath && !isLocked && (
            <a
              href={`/api/resources/download?resource=${resource.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#14B8A7] text-white rounded-lg font-semibold hover:bg-[#0D9485] transition-colors"
            >
              <DownloadIcon className="w-5 h-5" />
              Download
              {resource.fileSize && <span className="text-sm opacity-80">({formatBytes(resource.fileSize)})</span>}
            </a>
          )}

          {resource.externalUrl && (
            <a
              href={resource.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#14B8A7] text-[#14B8A7] rounded-lg font-semibold hover:bg-[#14B8A7] hover:text-white transition-colors"
            >
              <ExternalLinkIcon className="w-5 h-5" />
              View External
            </a>
          )}

          {isLocked && (
            <Link
              href={`/login?callbackUrl=/resources/resource/${slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
            >
              <LockIcon className="w-5 h-5" />
              Login to Access
            </Link>
          )}

          <button className="inline-flex items-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <ShareIcon className="w-5 h-5" />
            Share
          </button>
        </div>
      </div>

      {/* Content */}
      {resource.content && (
        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Content</h2>
          <div className="prose prose-teal max-w-none whitespace-pre-wrap text-gray-700">
            {resource.content}
          </div>
        </div>
      )}

      {/* Embed Code (for videos) */}
      {resource.embedCode && !isLocked && (
        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Media</h2>
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
            {resource.embedCode.includes("youtube.com") || resource.embedCode.includes("vimeo.com") ? (
              <iframe
                src={extractEmbedUrl(resource.embedCode)}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <p className="flex items-center justify-center h-full text-gray-500">
                Embedded content not available
              </p>
            )}
          </div>
        </div>
      )}

      {/* File Info */}
      {resource.filePath && (
        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">File Information</h2>
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">Filename</dt>
              <dd className="font-medium text-gray-900 truncate">{resource.fileName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Type</dt>
              <dd className="font-medium text-gray-900">{resource.fileType}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Size</dt>
              <dd className="font-medium text-gray-900">
                {resource.fileSize ? formatBytes(resource.fileSize) : "N/A"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Downloads</dt>
              <dd className="font-medium text-gray-900">{resource.downloadCount}</dd>
            </div>
          </dl>
        </div>
      )}

      {/* Back Link */}
      <div className="mt-6">
        <Link
          href={resource.resource_categories ? `/resources/${sectionSlug}/${resource.resource_categories.slug}` : `/resources/${sectionSlug}`}
          className="text-[#14B8A7] hover:underline"
        >
          ← Back to {resource.resource_categories?.name || sectionConfig?.label || "Resources"}
        </Link>
      </div>
    </div>
  );
}

// Helper to extract embed URL safely
function extractEmbedUrl(embedCode: string): string | undefined {
  const srcMatch = embedCode.match(/src=["']([^"']+)["']/);
  return srcMatch ? srcMatch[1] : undefined;
}
