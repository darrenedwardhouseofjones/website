"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Clock,
  ExternalLink,
  AlertTriangle,
  Heart,
  Users,
  RefreshCw,
  MapPin,
  X,
  Calendar,
  Building,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

// Dynamic import for 3D globe (no SSR)
const EventGlobe = dynamic(() => import("@/components/globe/EventGlobe"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[500px] bg-gray-900 rounded-xl flex items-center justify-center">
      <div className="text-center">
        <RefreshCw className="w-8 h-8 text-[#14B8A7] animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Loading globe...</p>
      </div>
    </div>
  ),
});

interface WorldEvent {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  countries: string[];
  lat: number;
  lng: number;
}

interface _RSSSettings {
  rssFeedUrl: string;
  rssEnabled: boolean;
  rssRefreshInterval: number;
  rssMaxItems: number;
}

export default function WorldEventsPage() {
  const [events, setEvents] = useState<WorldEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<WorldEvent | null>(null);
  const [viewMode, setViewMode] = useState<"globe" | "list">("globe");

  useEffect(() => {
    fetchEvents();
  }, []);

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

  const handleMarkerClick = (event: WorldEvent) => {
    setSelectedEvent(event);
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#134E4A] to-[#0A0A1F] text-white py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-4">
              <Globe className="w-5 h-5 text-[#14B8A7]" />
              <span className="text-sm font-medium text-gray-300">Real-time Humanitarian Updates</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-4">
              World <span className="text-[#14B8A7]">Events</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Explore humanitarian crises and relief efforts around the globe
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("globe")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "globe"
                    ? "bg-white text-[#14B8A7] shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Globe className="w-4 h-4 inline mr-2" />
                Globe
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-[#14B8A7] shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                List
              </button>
            </div>

            {lastUpdated && (
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <span className="text-sm text-gray-500 flex items-center">
              {events.length} events
            </span>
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

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-red-700">{error}</span>
            <button onClick={fetchEvents} className="ml-auto text-red-700 hover:underline">
              Try again
            </button>
          </div>
        )}

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Globe / List View */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="w-full h-[600px] bg-gray-900 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <RefreshCw className="w-8 h-8 text-[#14B8A7] animate-spin mx-auto mb-4" />
                  <p className="text-gray-400">Loading events...</p>
                </div>
              </div>
            ) : viewMode === "globe" ? (
              <div className="h-[600px]">
                <EventGlobe
                  events={events}
                  onMarkerClick={handleMarkerClick}
                  selectedEvent={selectedEvent}
                />
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden max-h-[600px] overflow-y-auto">
                {events.map((event) => {
                  const categoryStyle = getCategoryIcon(event.title);
                  const IconComponent = categoryStyle.icon;
                  return (
                    <button
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`w-full p-4 flex items-start gap-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                        selectedEvent?.id === event.id ? "bg-teal-50" : ""
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${categoryStyle.bg} shrink-0`}>
                        <IconComponent className={`w-4 h-4 ${categoryStyle.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 line-clamp-2">{event.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.countries[0]}
                          </span>
                          <span>•</span>
                          <span>{formatDate(event.pubDate)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Event Detail Panel */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedEvent ? (
                <motion.div
                  key={selectedEvent.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden sticky top-24"
                >
                  {/* Header */}
                  <div className="p-4 bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="text-sm font-medium">Event Details</span>
                      </div>
                      <button
                        onClick={() => setSelectedEvent(null)}
                        className="p-1 hover:bg-white/20 rounded transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-3">
                      {selectedEvent.title}
                    </h3>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span>{selectedEvent.countries.join(", ")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{formatDate(selectedEvent.pubDate)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Building className="w-4 h-4 text-gray-400" />
                        <span>{selectedEvent.source}</span>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">
                      {selectedEvent.description}
                    </p>

                    <a
                      href={selectedEvent.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 w-full justify-center px-4 py-3 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors font-medium"
                    >
                      Read Full Article
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Coordinates */}
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
                    Location: {selectedEvent.lat.toFixed(2)}°, {selectedEvent.lng.toFixed(2)}°
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gray-50 rounded-xl border border-gray-200 p-8 text-center sticky top-24"
                >
                  <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium mb-2">Select an Event</p>
                  <p className="text-sm text-gray-400">
                    Click on a marker on the globe or an item in the list to view event details
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Attribution */}
        <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Globe className="w-6 h-6 text-[#14B8A7]" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Data Source: ReliefWeb</p>
                <p className="text-sm text-gray-600">
                  Humanitarian information service by UN OCHA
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
        <div className="mt-6 text-center">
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
