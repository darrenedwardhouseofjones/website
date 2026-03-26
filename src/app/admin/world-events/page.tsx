"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  GlobeAltIcon,
  ArrowPathIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowTopRightOnSquareIcon,
  CogIcon,
} from "@heroicons/react/24/outline";

interface WorldEvent {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
}

export default function AdminWorldEventsPage() {
  const [events, setEvents] = useState<WorldEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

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
        setLastUpdated(data.lastUpdated);
      } else {
        setError("Failed to load events");
      }
    } catch {
      setError("Failed to connect to events feed");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">World Events Feed</h1>
          <p className="text-gray-500">Humanitarian updates from ReliefWeb RSS feed</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/world-events/settings"
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <CogIcon className="w-4 h-4" />
            Settings
          </Link>
          <button
            onClick={fetchEvents}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <GlobeAltIcon className="w-5 h-5 text-[#14B8A7]" />
            <span className="text-sm text-gray-600">
              Source: <span className="font-medium text-gray-900">ReliefWeb</span>
            </span>
          </div>
          {lastUpdated && (
            <div className="flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600">
                Last updated: <span className="font-medium text-gray-900">{formatDate(lastUpdated)}</span>
              </span>
            </div>
          )}
          <div className="text-sm text-gray-600">
            Total events: <span className="font-medium text-gray-900">{events.length}</span>
          </div>
        </div>
        <a
          href="https://reliefweb.int"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[#14B8A7] hover:underline flex items-center gap-1"
        >
          Visit ReliefWeb
          <ArrowTopRightOnSquareIcon className="w-4 h-4" />
        </a>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />
          <span className="text-red-700">{error}</span>
          <button onClick={fetchEvents} className="ml-auto text-red-700 hover:underline">
            Try again
          </button>
        </div>
      )}

      {/* Events Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Published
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
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-8 ml-auto"></div>
                    </td>
                  </tr>
                ))
              ) : events.length > 0 ? (
                events.map((event, index) => (
                  <motion.tr
                    key={event.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: index * 0.02 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="max-w-md">
                        <p className="text-sm font-medium text-gray-900 line-clamp-2">
                          {event.title}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                          {event.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs bg-teal-100 text-teal-700 rounded-full">
                        {event.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(event.pubDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <a
                        href={event.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#14B8A7] hover:underline inline-flex items-center gap-1"
                      >
                        View
                        <ArrowTopRightOnSquareIcon className="w-3 h-3" />
                      </a>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    No events available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attribution */}
      <div className="mt-6 p-4 bg-gray-50 rounded-xl text-sm text-gray-600">
        <p>
          <strong>Data Source:</strong> World events are sourced from{" "}
          <a
            href="https://reliefweb.int"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#14B8A7] hover:underline"
          >
            ReliefWeb
          </a>
          , the leading humanitarian information service by the UN Office for the Coordination of Humanitarian Affairs (OCHA).
        </p>
      </div>
    </div>
  );
}
