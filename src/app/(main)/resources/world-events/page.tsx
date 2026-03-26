"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  Clock,
  ExternalLink,
  AlertTriangle,
  Heart,
  Users,
  RefreshCw,
  MapPin,
} from "lucide-react";
import Link from "next/link";

interface WorldEvent {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  category?: string;
  country?: string;
}

interface RSSSettings {
  rssFeedUrl: string;
  rssEnabled: boolean;
  rssRefreshInterval: number;
  rssMaxItems: number;
}

export default function WorldEventsPage() {
  const [events, setEvents] = useState<WorldEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<RSSSettings | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (settings?.rssEnabled) {
      fetchEvents();
    }
  }, [settings]);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/admin/settings/world-events");
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      } else {
        // Use defaults if settings not found
        setSettings({
          rssFeedUrl: "https://reliefweb.int/updates/rss.xml",
          rssEnabled: true,
          rssRefreshInterval: 30,
          rssMaxItems: 50,
        });
      }
    } catch {
      // Use defaults on error
      setSettings({
        rssFeedUrl: "https://reliefweb.int/updates/rss.xml",
        rssEnabled: true,
        rssRefreshInterval: 30,
        rssMaxItems: 50,
      });
    }
  };

  const fetchEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/world-events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
        setLastUpdated(new Date());
      } else {
        setError("Failed to load world events");
      }
    } catch {
      setError("Failed to connect to events feed");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const getCategoryIcon = (title: string) => {
    const lower = title.toLowerCase();
    if (lower.includes("conflict") || lower.includes("war") || lower.includes("attack")) {
      return { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-100" };
    }
    if (lower.includes("aid") || lower.includes("help") || lower.includes("support")) {
      return { icon: Heart, color: "text-pink-500", bg: "bg-pink-100" };
    }
    if (lower.includes("refugee") || lower.includes("displaced") || lower.includes("migration")) {
      return { icon: Users, color: "text-blue-500", bg: "bg-blue-100" };
    }
    return { icon: Globe, color: "text-teal-500", bg: "bg-teal-100" };
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white py-20">
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full mb-6">
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium">Real-time Humanitarian Updates</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              World Events
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Stay informed about humanitarian crises, disaster relief efforts, and global aid initiatives from around the world.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Latest Updates</h2>
            {lastUpdated && (
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <Clock className="w-4 h-4" />
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchEvents}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-2">{error}</p>
            <button
              onClick={fetchEvents}
              className="text-[#14B8A7] hover:underline"
            >
              Try again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl">
            <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No events available at the moment</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => {
              const categoryStyle = getCategoryIcon(event.title);
              const IconComponent = categoryStyle.icon;
              return (
                <motion.a
                  key={event.id}
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  {/* Header */}
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`p-2 rounded-lg ${categoryStyle.bg}`}>
                        <IconComponent className={`w-5 h-5 ${categoryStyle.color}`} />
                      </div>
                      <span className="text-xs text-gray-500 flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-3 h-3" />
                        {formatDate(event.pubDate)}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-[#14B8A7] transition-colors line-clamp-2">
                      {event.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {event.description}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {event.source || "ReliefWeb"}
                    </span>
                    <span className="text-xs text-[#14B8A7] flex items-center gap-1 group-hover:underline">
                      Read more
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </motion.a>
              );
            })}
          </div>
        )}

        {/* Attribution */}
        <div className="mt-12 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Globe className="w-6 h-6 text-[#14B8A7]" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Data Source</p>
                <p className="text-sm text-gray-600">
                  World events are sourced from ReliefWeb, the leading humanitarian information service.
                </p>
              </div>
            </div>
            <a
              href="https://reliefweb.int"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#14B8A7] hover:underline"
            >
              Visit ReliefWeb
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Back to Resources */}
        <div className="mt-8 text-center">
          <Link
            href="/resources"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-[#14B8A7] transition-colors"
          >
            ← Back to Resources
          </Link>
        </div>
      </div>
    </main>
  );
}
