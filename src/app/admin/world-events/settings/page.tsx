"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  CogIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

interface RSSSettings {
  rssFeedUrl: string;
  rssEnabled: boolean;
  rssRefreshInterval: number;
  rssMaxItems: number;
}

export default function WorldEventsSettingsPage() {
  const [settings, setSettings] = useState<RSSSettings>({
    rssFeedUrl: "https://reliefweb.int/updates/rss.xml",
    rssEnabled: true,
    rssRefreshInterval: 30,
    rssMaxItems: 50,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/settings/world-events");
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/settings/world-events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: "success", text: "Settings saved successfully!" });
      } else {
        setMessage({ type: "error", text: "Failed to save settings" });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to save settings" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">World Events Settings</h1>
        <p className="text-gray-500">Configure the RSS feed source for world humanitarian events</p>
      </div>

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircleIcon className="w-5 h-5" />
          ) : (
            <ExclamationCircleIcon className="w-5 h-5" />
          )}
          {message.text}
        </motion.div>
      )}

      {/* Settings Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Enable World Events Feed</h3>
              <p className="text-sm text-gray-500">
                Display humanitarian events on the public World Events page
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.rssEnabled}
                onChange={(e) => setSettings({ ...settings, rssEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#14B8A7]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#14B8A7]"></div>
            </label>
          </div>

          {/* RSS Feed URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              RSS Feed URL
            </label>
            <input
              type="url"
              value={settings.rssFeedUrl}
              onChange={(e) => setSettings({ ...settings, rssFeedUrl: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
              placeholder="https://reliefweb.int/updates/rss.xml"
            />
            <p className="text-xs text-gray-500 mt-1">
              Default: ReliefWeb humanitarian updates RSS feed
            </p>
          </div>

          {/* Refresh Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Refresh Interval (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={1440}
              value={settings.rssRefreshInterval}
              onChange={(e) => setSettings({ ...settings, rssRefreshInterval: parseInt(e.target.value, 10) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              How often to refresh the feed (5-1440 minutes)
            </p>
          </div>

          {/* Max Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Items to Display
            </label>
            <input
              type="number"
              min={10}
              max={100}
              value={settings.rssMaxItems}
              onChange={(e) => setSettings({ ...settings, rssMaxItems: parseInt(e.target.value, 10) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum number of events to show (10-100)
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">About ReliefWeb</h4>
            <p className="text-sm text-gray-600">
              ReliefWeb is the leading humanitarian information service provided by the United Nations
              Office for the Coordination of Humanitarian Affairs (OCHA). It provides reliable disaster
              and crisis updates from over 4,000 sources worldwide.
            </p>
            <a
              href="https://reliefweb.int"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#14B8A7] hover:underline mt-2 inline-block"
            >
              Learn more about ReliefWeb →
            </a>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={fetchSettings}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50"
            >
              {isSaving && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
