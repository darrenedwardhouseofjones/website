"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import {
  Tag,
  Search,
  Newspaper,
  RefreshCw,
  BookOpen,
  Users,
  Shield,
  Globe
} from "lucide-react";

// Category icon mapping
const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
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

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, []);

  const fetchPosts = async () => {
    try {
    const params = new URLSearchParams();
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

  const featuredPost = posts.find((p) => p.featured);
  const regularPosts = posts.filter((p) => !p.featured);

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
      <section className="relative bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              News & Updates
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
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
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedCategory(null);
                  }}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
            </div>

            {/* Regular Posts Grid */}
            {regularPosts.length > 0 ? (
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
                          priority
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
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Categories */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 px-6 pt-6">
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery("");
                  }}
                  className={`w-full text-left px-6 py-2 transition-colors ${
                    !selectedCategory
                      ? "bg-[#14B8A7]/10 text-[#14B8A7] font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Posts
                </button>
                {categories.map((cat) => {
                  const IconComponent = categoryIcons[cat.slug] || Tag;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setSearchQuery("");
                      }}
                      className={`w-full text-left px-6 py-2 flex items-center justify-between transition-colors ${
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
