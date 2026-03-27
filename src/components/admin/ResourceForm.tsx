"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  CloudArrowUpIcon,
  DocumentTextIcon,
  PlayIcon,
  MusicalNoteIcon,
  PhotoIcon,
  NewspaperIcon,
  LinkIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

interface ResourceFormProps {
  resource?: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    content: string | null;
    type: string;
    categoryId: string | null;
    accessLevel: string;
    featured: boolean;
    author: string | null;
    source: string | null;
    externalUrl: string | null;
    fileName: string | null;
    filePath: string | null;
    fileSize: number | null;
    fileType: string | null;
    resource_tag_rels: { resource_tags: { id: string; name: string } }[];
  };
  categories: { id: string; name: string; slug: string }[];
}

const resourceTypes = [
  { value: "DOCUMENT", label: "Document", icon: DocumentTextIcon, description: "PDF, DOC, TXT files" },
  { value: "VIDEO", label: "Video", icon: PlayIcon, description: "YouTube, Vimeo, or uploaded" },
  { value: "AUDIO", label: "Audio", icon: MusicalNoteIcon, description: "MP3, podcasts" },
  { value: "IMAGE", label: "Image", icon: PhotoIcon, description: "PNG, JPG, SVG" },
  { value: "ARTICLE", label: "Article", icon: NewspaperIcon, description: "Rich text content" },
  { value: "EXTERNAL", label: "External Link", icon: LinkIcon, description: "Link to external content" },
];

const accessLevels = [
  { value: "PUBLIC", label: "Public", description: "Anyone can access" },
  { value: "REGISTERED", label: "Registered", description: "Must be logged in" },
  { value: "MEMBER", label: "Members Only", description: "Paid members only" },
  { value: "ADMIN", label: "Admin Only", description: "Internal use only" },
];

const acceptedFileTypes: Record<string, string> = {
  DOCUMENT: ".pdf,.doc,.docx,.txt,.md,.rtf",
  VIDEO: ".mp4,.webm,.mov",
  AUDIO: ".mp3,.wav,.m4a,.ogg",
  IMAGE: ".png,.jpg,.jpeg,.gif,.svg,.webp",
  ARTICLE: "",
  EXTERNAL: "",
};

const maxFileSize = 100 * 1024 * 1024; // 100MB

export default function ResourceForm({ resource, categories }: ResourceFormProps) {
  const router = useRouter();
  const isEditing = !!resource;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form state
  const [title, setTitle] = useState(resource?.title || "");
  const [slug, setSlug] = useState(resource?.slug || "");
  const [description, setDescription] = useState(resource?.description || "");
  const [content, setContent] = useState(resource?.content || "");
  const [type, setType] = useState(resource?.type || "DOCUMENT");
  const [categoryId, setCategoryId] = useState(resource?.categoryId || "");
  const [accessLevel, setAccessLevel] = useState(resource?.accessLevel || "PUBLIC");
  const [featured, setFeatured] = useState(resource?.featured || false);
  const [author, setAuthor] = useState(resource?.author || "");
  const [source, setSource] = useState(resource?.source || "");
  const [externalUrl, setExternalUrl] = useState(resource?.externalUrl || "");

  // File state
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [existingFile, setExistingFile] = useState(resource?.fileName || null);

  // Tags state
  const [tags, setTags] = useState<string[]>(resource?.resource_tag_rels.map((t: { resource_tags: { name: string } }) => t.resource_tags.name) || []);
  const [tagInput, setTagInput] = useState("");

  // Auto-generate slug from title
  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!isEditing && !slug) {
      setSlug(
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 100)
      );
    }
  };

  // File drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        validateAndSetFile(droppedFile);
      }
    },
    [type]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (file: File) => {
    // Check file size
    if (file.size > maxFileSize) {
      setError(`File size exceeds 100MB limit`);
      return;
    }

    // Check file type
    const accepted = acceptedFileTypes[type];
    if (accepted) {
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      if (!accepted.includes(extension)) {
        setError(`Invalid file type. Accepted: ${accepted}`);
        return;
      }
    }

    setFile(file);
    setError(null);
  };

  const removeFile = () => {
    setFile(null);
    setExistingFile(null);
  };

  // Tags management
  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("slug", slug);
      formData.append("description", description);
      formData.append("content", content);
      formData.append("type", type);
      formData.append("categoryId", categoryId);
      formData.append("accessLevel", accessLevel);
      formData.append("featured", featured.toString());
      formData.append("author", author);
      formData.append("source", source);
      formData.append("externalUrl", externalUrl);
      formData.append("tags", JSON.stringify(tags));

      if (file) {
        formData.append("file", file);
      }

      const url = isEditing
        ? `/api/admin/resources/${resource.id}`
        : "/api/admin/resources";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save resource");
      }

      router.push("/admin/content/resources");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const currentType = resourceTypes.find((t) => t.value === type);
  const needsFile = type !== "ARTICLE" && type !== "EXTERNAL";
  const needsExternalUrl = type === "EXTERNAL";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
          >
            <ExclamationCircleIcon className="w-5 h-5 text-red-500 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Error</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Basic Info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

        <div className="grid gap-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              placeholder="Resource title"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent font-mono text-sm"
              placeholder="resource-slug"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              placeholder="Brief description of the resource"
            />
          </div>

          {/* Author & Source */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                placeholder="Author name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                placeholder="Original source"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Type & Category */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Type & Category</h2>

        {/* Resource Type */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Resource Type <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {resourceTypes.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`p-3 rounded-lg border-2 text-center transition-colors ${
                    type === t.value
                      ? "border-[#14B8A7] bg-[#14B8A7]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <Icon className={`w-6 h-6 mx-auto mb-1 ${type === t.value ? "text-[#14B8A7]" : "text-gray-400"}`} />
                  <span className={`text-xs font-medium ${type === t.value ? "text-[#14B8A7]" : "text-gray-600"}`}>
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
          {currentType && <p className="text-sm text-gray-500 mt-2">{currentType.description}</p>}
        </div>

        {/* Category */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
          >
            <option value="">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              placeholder="Add a tag"
            />
            <button
              type="button"
              onClick={addTag}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500">
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* File Upload (for documents, media) */}
      {needsFile && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">File Upload</h2>

          {/* Existing file */}
          {existingFile && !file && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DocumentTextIcon className="w-8 h-8 text-gray-400" />
                <div>
                  <p className="font-medium text-gray-900">{existingFile}</p>
                  <p className="text-sm text-gray-500">Current file</p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Drop zone */}
          {!existingFile && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                isDragging ? "border-[#14B8A7] bg-[#14B8A7]/5" : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input
                type="file"
                accept={acceptedFileTypes[type]}
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <CheckCircleIcon className="w-8 h-8 text-green-500" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="font-medium text-gray-700 mb-1">
                    Drag and drop your file here, or click to browse
                  </p>
                  <p className="text-sm text-gray-500">
                    Accepted: {acceptedFileTypes[type] || "Any file"} • Max 100MB
                  </p>
                </>
              )}
            </div>
          )}

          {/* Upload progress */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-[#14B8A7] h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* External URL (for external links) */}
      {needsExternalUrl && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">External Link</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              required={needsExternalUrl}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              placeholder="https://example.com/resource"
            />
          </div>
        </div>
      )}

      {/* Content (for articles) */}
      {type === "ARTICLE" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Article Content</h2>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent font-mono text-sm"
            placeholder="Write your article content here... (Markdown supported)"
          />
        </div>
      )}

      {/* Access Control */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Access Control</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Access Level</label>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-2">
            {accessLevels.map((level) => (
              <button
                key={level.value}
                type="button"
                onClick={() => setAccessLevel(level.value)}
                className={`p-3 rounded-lg border-2 text-left transition-colors ${
                  accessLevel === level.value
                    ? "border-[#14B8A7] bg-[#14B8A7]/5"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <span className={`font-medium ${accessLevel === level.value ? "text-[#14B8A7]" : "text-gray-900"}`}>
                  {level.label}
                </span>
                <p className="text-xs text-gray-500 mt-1">{level.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Featured */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="w-5 h-5 text-[#14B8A7] border-gray-300 rounded focus:ring-[#14B8A7]"
          />
          <div>
            <span className="font-medium text-gray-900">Featured Resource</span>
            <p className="text-sm text-gray-500">Show prominently on resources page</p>
          </div>
        </label>
      </div>

      {/* Submit Buttons */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !title || !slug}
          className="px-6 py-2 bg-[#14B8A7] text-white rounded-lg font-semibold hover:bg-[#0D9485] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Saving..." : isEditing ? "Update Resource" : "Create Resource"}
        </button>
      </div>
    </form>
  );
}
