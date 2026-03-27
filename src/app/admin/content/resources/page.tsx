"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentTextIcon,
  PlayIcon,
  MusicalNoteIcon,
  PhotoIcon,
  NewspaperIcon,
  LinkIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CloudArrowUpIcon,
} from "@heroicons/react/24/outline";

interface Resource {
  id: string;
  title: string;
  slug: string;
  type: string;
  resource_categories: { name: string } | null;
  accessLevel: string;
  isActive: boolean;
  featured: boolean;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function AdminResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [accessFilter, setAccessFilter] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isLoading) fetchResources();
  }, [typeFilter, categoryFilter, accessFilter]);

  const fetchData = async () => {
    await Promise.all([fetchResources(), fetchCategories()]);
    setIsLoading(false);
  };

  const fetchResources = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (typeFilter) params.set("type", typeFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (accessFilter) params.set("accessLevel", accessFilter);

      const response = await fetch(`/api/admin/resources?${params}`);
      if (response.ok) {
        const data = await response.json();
        setResources(data.resources);
      }
    } catch (error) {
      console.error("Failed to fetch resources:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/resources/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResources();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;

    try {
      const response = await fetch(`/api/admin/resources/${id}`, { method: "DELETE" });
      if (response.ok) {
        setResources(resources.filter((r) => r.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete resource:", error);
    }
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, React.ComponentType<{ className?: string }>> = {
      DOCUMENT: DocumentTextIcon,
      VIDEO: PlayIcon,
      AUDIO: MusicalNoteIcon,
      IMAGE: PhotoIcon,
      ARTICLE: NewspaperIcon,
      EXTERNAL: LinkIcon,
    };
    return icons[type] || DocumentTextIcon;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getAccessBadge = (level: string) => {
    const styles: Record<string, string> = {
      PUBLIC: "bg-green-100 text-green-700",
      REGISTERED: "bg-blue-100 text-blue-700",
      MEMBER: "bg-purple-100 text-purple-700",
      ADMIN: "bg-red-100 text-red-700",
    };
    return styles[level] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resources</h1>
          <p className="text-gray-500">Manage documents, media, and articles</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/content/resources/categories"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Categories
          </Link>
          <Link
            href="/admin/content/resources/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors"
          >
            <PlusIcon className="w-5 h-5" />
            Add Resource
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: "Total Resources", value: resources.length, color: "bg-blue-100 text-blue-600" },
          { label: "Documents", value: resources.filter((r) => r.type === "DOCUMENT").length, color: "bg-orange-100 text-orange-600" },
          { label: "Videos", value: resources.filter((r) => r.type === "VIDEO").length, color: "bg-red-100 text-red-600" },
          { label: "Total Views", value: resources.reduce((sum, r) => sum + r.viewCount, 0), color: "bg-green-100 text-green-600" },
          { label: "Downloads", value: resources.reduce((sum, r) => sum + r.downloadCount, 0), color: "bg-purple-100 text-purple-600" },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color.split(" ")[1]}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
          >
            <option value="">All Types</option>
            <option value="DOCUMENT">Documents</option>
            <option value="VIDEO">Videos</option>
            <option value="AUDIO">Audio</option>
            <option value="IMAGE">Images</option>
            <option value="ARTICLE">Articles</option>
            <option value="EXTERNAL">External Links</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
          >
            <option value="">All Access</option>
            <option value="PUBLIC">Public</option>
            <option value="REGISTERED">Registered</option>
            <option value="MEMBER">Members Only</option>
            <option value="ADMIN">Admin Only</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Resources Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resource
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Access
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stats
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-48"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-8 ml-auto"></div>
                    </td>
                  </tr>
                ))
              ) : resources.length > 0 ? (
                resources.map((resource) => {
                  const TypeIcon = getTypeIcon(resource.type);
                  return (
                    <motion.tr
                      key={resource.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <TypeIcon className="w-5 h-5 text-gray-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{resource.title}</p>
                            <p className="text-xs text-gray-500">{resource.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {resource.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {resource.resource_categories?.name || "Uncategorized"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getAccessBadge(resource.accessLevel)}`}>
                          {resource.accessLevel}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-3">
                          <span>{resource.viewCount} views</span>
                          <span>{resource.downloadCount} downloads</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {resource.featured && (
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">Featured</span>
                          )}
                          <span className={`px-2 py-0.5 text-xs rounded ${resource.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                            {resource.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={`/resources/${resource.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 hover:bg-gray-100 rounded"
                            title="View"
                          >
                            <EyeIcon className="w-4 h-4 text-gray-400" />
                          </a>
                          <Link
                            href={`/admin/content/resources/${resource.id}/edit`}
                            className="p-1 hover:bg-gray-100 rounded"
                            title="Edit"
                          >
                            <PencilIcon className="w-4 h-4 text-gray-400" />
                          </Link>
                          <button
                            onClick={() => handleDelete(resource.id)}
                            className="p-1 hover:bg-red-100 rounded"
                            title="Delete"
                          >
                            <TrashIcon className="w-4 h-4 text-gray-400 hover:text-red-500" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <CloudArrowUpIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No resources found</p>
                    <Link
                      href="/admin/content/resources/new"
                      className="text-[#14B8A7] hover:underline mt-2 inline-block"
                    >
                      Add your first resource
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
