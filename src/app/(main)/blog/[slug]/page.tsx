"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  ArrowLeftIcon,
  ShareIcon,
} from "@heroicons/react/24/outline";
import { Tag } from "lucide-react";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  imageAlt: string | null;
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
    id: string;
    name: string;
    slug: string;
  }[];
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/blog/${slug}`);
      if (!response.ok) {
        if (response.status === 404) {
          setError("Post not found");
        } else {
          setError("Failed to load post");
        }
        return;
      }
      const data = await response.json();
      setPost(data);
    } catch (err) {
      console.error("Failed to fetch post:", err);
      setError("Failed to load post");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          url: window.location.href,
        });
      } catch {
        // Share cancelled
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="h-96 bg-gray-200 rounded-2xl mb-8"></div>
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              {error || "Post not found"}
            </h1>
            <Link
              href="/blog"
              className="inline-flex items-center text-[#14B8A7] hover:text-[#0D9485]"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to Blog
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Section with Cover Image */}
      {post.coverImage && (
        <div className="relative h-64 md:h-96 w-full">
          <Image
            src={post.coverImage}
            alt={post.imageAlt || post.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
        </div>
      )}

      <article className="container mx-auto px-4 py-12">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center text-[#14B8A7] hover:text-[#0D9485] mb-8"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Blog
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            {/* Category & Date */}
            <div className="flex items-center gap-4 mb-4">
              {post.category && (
                <Link
                  href={`/blog?category=${post.category.slug}`}
                  className="inline-block px-3 py-1 rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: post.category.color }}
                >
                  {post.category.name}
                </Link>
              )}
              <span className="text-gray-500 text-sm flex items-center gap-1">
                <CalendarIcon className="w-4 h-4" />
                {formatDate(post.publishedAt)}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              {post.title}
            </h1>

            {/* Author & Read Time */}
            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-200">
              <div className="flex items-center gap-2 text-gray-600">
                <UserIcon className="w-5 h-5" />
                <span>{post.author}</span>
              </div>
              {post.readTime && (
                <div className="flex items-center gap-2 text-gray-600">
                  <ClockIcon className="w-5 h-5" />
                  <span>{post.readTime} min read</span>
                </div>
              )}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 text-gray-600 hover:text-[#14B8A7] transition-colors"
              >
                <ShareIcon className="w-5 h-5" />
                <span>Share</span>
              </button>
            </div>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                {post.excerpt}
              </p>
            )}

            {/* Content - Safe rendering with preserved formatting */}
            <div className="prose prose-lg prose-teal max-w-none">
              <BlogContent content={post.content} />
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-gray-200">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-5 h-5 text-gray-400" />
                  {post.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/blog?tag=${tag.slug}`}
                      className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm hover:bg-[#14B8A7]/10 hover:text-[#14B8A7] transition-colors"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Newsletter CTA */}
            <div className="bg-gradient-to-br from-[#14B8A7]/10 to-[#0D9485]/10 rounded-xl p-6 text-center sticky top-8">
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
      </article>
    </main>
  );
}

// Safe blog content renderer - parses markdown without dangerouslySetInnerHTML
function BlogContent({ content }: { content: string }) {
  if (!content) return null;

  // Split content into lines and render safely
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let inList = false;

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();

    // Handle list items
    if (trimmedLine.startsWith("- ") || /^\d+\. /.test(trimmedLine)) {
      inList = true;
      listItems.push(trimmedLine.replace(/^(- |\d+\. )/, ""));
      return;
    }

    // Close list if we were in one
    if (inList && listItems.length > 0) {
      elements.push(
        <ul key={`list-${index}`} className="list-disc list-inside my-4 space-y-2">
          {listItems.map((item, i) => (
            <li key={i} className="text-gray-700">{item}</li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }

    // Skip empty lines
    if (!trimmedLine) {
      elements.push(<div key={`space-${index}`} className="h-4" />);
      return;
    }

    // Headers
    if (trimmedLine.startsWith("### ")) {
      elements.push(
        <h3 key={index} className="text-xl font-bold text-gray-900 mt-8 mb-4">
          {trimmedLine.replace("### ", "")}
        </h3>
      );
      return;
    }
    if (trimmedLine.startsWith("## ")) {
      elements.push(
        <h2 key={index} className="text-2xl font-bold text-gray-900 mt-8 mb-4">
          {trimmedLine.replace("## ", "")}
        </h2>
      );
      return;
    }
    if (trimmedLine.startsWith("# ")) {
      elements.push(
        <h1 key={index} className="text-3xl font-bold text-gray-900 mt-8 mb-4">
          {trimmedLine.replace("# ", "")}
        </h1>
      );
      return;
    }

    // Blockquote
    if (trimmedLine.startsWith("> ")) {
      elements.push(
        <blockquote
          key={index}
          className="border-l-4 border-[#14B8A7] pl-4 italic text-gray-600 my-4"
        >
          {trimmedLine.replace("> ", "")}
        </blockquote>
      );
      return;
    }

    // Horizontal rule
    if (trimmedLine === "---") {
      elements.push(<hr key={index} className="my-8 border-gray-200" />);
      return;
    }

    // Regular paragraph with inline formatting
    const formattedLine = formatInlineText(trimmedLine);
    elements.push(
      <p key={index} className="text-gray-700 leading-relaxed my-2">
        {formattedLine}
      </p>
    );
  });

  // Handle any remaining list items
  if (listItems.length > 0) {
    elements.push(
      <ul key="list-final" className="list-disc list-inside my-4 space-y-2">
        {listItems.map((item, i) => (
          <li key={i} className="text-gray-700">{item}</li>
        ))}
      </ul>
    );
  }

  return <>{elements}</>;
}

// Format inline text (bold, italic, links) safely
function formatInlineText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  // Process bold text
  const boldRegex = /\*\*(.*?)\*\*/g;
  // Process italic text
  const italicRegex = /\*(.*?)\*/g;
  // Process links
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

  // Simple approach: split by patterns and format
  const tokens = remaining.split(/(\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g);

  tokens.forEach((token) => {
    if (!token) return;

    // Bold
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
      return;
    }

    // Italic (but not bold)
    if (token.startsWith("*") && token.endsWith("*") && !token.startsWith("**")) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
      return;
    }

    // Links
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      parts.push(
        <a
          key={key++}
          href={linkMatch[2]}
          className="text-[#14B8A7] hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {linkMatch[1]}
        </a>
      );
      return;
    }

    // Plain text
    parts.push(<span key={key++}>{token}</span>);
  });

  return parts;
}
