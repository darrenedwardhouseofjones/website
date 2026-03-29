"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import {
  Tag,
  Newspaper,
  RefreshCw,
  BookOpen,
  Users,
  Shield,
  Globe
} from "lucide-react";

// Category icon mapping
const categoryIcons: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  news: Newspaper,
  updates: RefreshCw,
  resources: BookOpen,
  community: Users,
  sovereignty: Shield,
  diplomacy: Globe,
};

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  author: string;
  readTime: number | null;
  publishedAt: Date | null;
  featured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    color: string;
  } | null;
  tags: {
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
  description: string | null;
  postCount: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const POSTS_PER_PAGE = 6;

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: POSTS_PER_PAGE,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [selectedCategory, pagination.page]);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", POSTS_PER_PAGE.toString());
      if (selectedCategory) {
        params.set("category", selectedCategory);
      }
      if (searchQuery) {
        params.set("search", searchQuery);
      }

      const response = await fetch(`/api/blog?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
        setPagination(data.pagination || pagination);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/blog/categories");
      if (response.ok) {
        setCategories(await response.json());
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleCategoryChange = (slug: string | null) => {
    setSelectedCategory(slug);
    setSearchQuery("");
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory(null);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setPagination((p) => ({ ...p, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const featuredPost = pagination.page === 1 && !selectedCategory && !searchQuery
    ? posts.find((p) => p.featured)
    : null;
  const regularPosts = featuredPost
    ? posts.filter((p) => !p.featured)
    : posts;

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#1E3A5F] to-[#0F172A] text-white py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-2xl md:text-3xl font-bold mb-4">
              News & <span className="text-[#60A5FA]">Updates</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Stay informed with the latest news, updates, and insights from New World Alliances.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Featured Post */}
            {featuredPost && (
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Link href={`/blog/${featuredPost.slug}`} className="group block">
                  {featuredPost.coverImage && (
                    <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden mb-6">
                      <Image
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                  )}
                  <div className="px-2">
                    {featuredPost.category && (
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-3"
                        style={{
                          backgroundColor: `${featuredPost.category.color}15`,
                          color: featuredPost.category.color
                        }}
                      >
                        {(() => {
                          const IconComponent = categoryIcons[featuredPost.category.slug] || Tag;
                          return <IconComponent className="w-3.5 h-3.5" />;
                        })()}
                        {featuredPost.category.name}
                      </span>
                    )}
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 group-hover:text-[#14B8A7] transition-colors">
                      {featuredPost.title}
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {featuredPost.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        {featuredPost.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        {formatDate(featuredPost.publishedAt)}
                      </span>
                      {featuredPost.readTime && (
                        <span className="flex items-center gap-1">
                          <ClockIcon className="w-4 h-4" />
                          {featuredPost.readTime} min read
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.article>
            )}

            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
            </div>

            {/* Category Header */}
            {selectedCategory && (
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {categories.find(c => c.slug === selectedCategory)?.name || "Category"} Posts
                </h2>
                <button
                  onClick={() => handleCategoryChange(null)}
                  className="text-sm text-[#14B8A7] hover:text-[#0D9485]"
                >
                  View all posts
                </button>
              </div>
            )}

            {/* Loading State */}
            {isLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : regularPosts.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {regularPosts.map((post, index) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Link href={`/blog/${post.slug}`} className="group block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                      {post.coverImage && (
                        <div className="relative h-48 rounded-t-xl overflow-hidden">
                          <Image
                            src={post.coverImage}
                            alt={post.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        </div>
                      )}
                      <div className="p-5">
                        {post.category && (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2"
                            style={{
                              backgroundColor: `${post.category.color}15`,
                              color: post.category.color
                            }}
                          >
                            {(() => {
                              const IconComponent = categoryIcons[post.category.slug] || Tag;
                              return <IconComponent className="w-3 h-3" />;
                            })()}
                            {post.category.name}
                          </span>
                        )}
                        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#14B8A7] transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <UserIcon className="w-3.5 h-3.5" />
                            {post.author}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="w-3.5 h-3.5" />
                            {formatDate(post.publishedAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">No posts found</p>
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2 pt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeftIcon className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Show first page, last page, current page, and pages around current
                      if (page === 1 || page === pagination.totalPages) return true;
                      if (Math.abs(page - pagination.page) <= 1) return true;
                      return false;
                    })
                    .map((page, index, array) => (
                      <span key={page}>
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() => handlePageChange(page)}
                          className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                            pagination.page === page
                              ? "bg-[#14B8A7] text-white"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    ))}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRightIcon className="w-5 h-5" />
                </button>
              </nav>
            )}

            {/* Posts count info */}
            {pagination.total > 0 && (
              <p className="text-center text-sm text-gray-500">
                Showing {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} posts
              </p>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Categories */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <h3 className="text-lg font-bold text-gray-900 p-6 pb-4">
                Categories
              </h3>
              <div className="px-2 pb-4">
                <button
                  onClick={() => handleCategoryChange(null)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                    !selectedCategory
                      ? "bg-[#14B8A7]/10 text-[#14B8A7] font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Posts ({pagination.total})
                </button>
                {categories.map((cat) => {
                  const IconComponent = categoryIcons[cat.slug] || Tag;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={`w-full text-left px-4 py-2 rounded-lg flex items-center justify-between transition-colors ${
                        selectedCategory === cat.slug
                          ? "bg-[#14B8A7]/10 text-[#14B8A7] font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <IconComponent
                          className="w-4 h-4"
                          style={{ color: cat.color }}
                        />
                        <span>{cat.name}</span>
                      </span>
                      <span className="text-xs text-gray-400">({cat.postCount})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Newsletter CTA */}
            <div className="bg-gradient-to-br from-[#14B8A7]/10 to-[#0D9485]/10 rounded-xl p-6 text-center">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Stay Updated
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Get the latest news and updates delivered to your inbox.
              </p>
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              />
              <button className="w-full mt-3 px-4 py-2 bg-[#14B8A7] text-white rounded-lg font-medium hover:bg-[#0D9485] transition-colors">
                Subscribe
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
