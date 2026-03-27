"use client";

import { useState, useEffect } from "react";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  DocumentArrowDownIcon,
  EyeIcon,
  ClockIcon,
  DocumentTextIcon,
  UserIcon,
  ArrowsPointingOutIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

interface EngagementAnalytics {
  overview: {
    totalSessions: number;
    avgSessionDuration: number;
    bounceRate: number;
    pagesPerSession: number;
    documentViews: number;
    documentDownloads: number;
  };
  sessionsOverTime: Array<{
    date: string;
    sessions: number;
    avgDuration: number;
  }>;
  topDocuments: Array<{
    documentId: string;
    documentTitle: string | null;
    views: number;
    downloads: number;
  }>;
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  browserBreakdown: Array<{
    browser: string;
    count: number;
    percentage: number;
  }>;
  pageDepth: Array<{
    pages: string;
    sessions: number;
    percentage: number;
  }>;
}

const COLORS = ["#14B8A7", "#3B82F6", "#F97316", "#8B5CF6", "#EC4899"];

export default function EngagementAnalyticsPage() {
  const [data, setData] = useState<EngagementAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/engagement")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch engagement data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load engagement data</p>
      </div>
    );
  }

  const deviceData = [
    { name: "Desktop", value: data.deviceBreakdown.desktop, color: "#14B8A7" },
    { name: "Mobile", value: data.deviceBreakdown.mobile, color: "#3B82F6" },
    { name: "Tablet", value: data.deviceBreakdown.tablet, color: "#F97316" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link
          href="/admin/analytics"
          className="text-gray-500 hover:text-gray-700 text-sm"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <DocumentArrowDownIcon className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Engagement Analytics</h1>
          <p className="text-gray-600">Monitor document interactions and session behavior</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Sessions"
          value={data.overview.totalSessions.toLocaleString()}
          icon={<UserIcon className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="Avg Duration"
          value={formatDuration(data.overview.avgSessionDuration)}
          icon={<ClockIcon className="w-5 h-5" />}
          color="teal"
        />
        <StatCard
          title="Bounce Rate"
          value={`${data.overview.bounceRate.toFixed(1)}%`}
          icon={<ArrowsPointingOutIcon className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          title="Pages/Session"
          value={data.overview.pagesPerSession.toFixed(1)}
          icon={<DocumentTextIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Doc Views"
          value={data.overview.documentViews.toLocaleString()}
          icon={<EyeIcon className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="Downloads"
          value={data.overview.documentDownloads.toLocaleString()}
          icon={<DocumentArrowDownIcon className="w-5 h-5" />}
          color="pink"
        />
      </div>

      {/* Sessions Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sessions Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {data.sessionsOverTime && data.sessionsOverTime.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.sessionsOverTime}>
                  <defs>
                    <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
                  <YAxis stroke="#6B7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #E5E7EB",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sessions"
                    stroke="#8B5CF6"
                    fillOpacity={1}
                    fill="url(#colorSessions)"
                    name="Sessions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <UserIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No session data recorded yet</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Device Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {deviceData.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {deviceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  {deviceData.map((device) => (
                    <div key={device.name} className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: device.color }}
                        />
                        <span className="text-sm font-medium text-gray-900">{device.name}</span>
                      </div>
                      <p className="text-lg font-bold text-gray-700">{device.value}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No device data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Browser Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Browser Usage</CardTitle>
          </CardHeader>
          <CardContent>
            {data.browserBreakdown.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.browserBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis type="number" stroke="#6B7280" fontSize={12} />
                    <YAxis
                      dataKey="browser"
                      type="category"
                      stroke="#6B7280"
                      fontSize={12}
                      width={80}
                    />
                    <Tooltip />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {data.browserBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No browser data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Documents */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Documents</CardTitle>
          </CardHeader>
          <CardContent>
            {data.topDocuments.length > 0 ? (
              <div className="space-y-3">
                {data.topDocuments.slice(0, 10).map((doc, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                      <DocumentTextIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                        {doc.documentTitle || "Untitled Document"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1 text-gray-600">
                        <EyeIcon className="w-3 h-3" />
                        {doc.views}
                      </span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <DocumentArrowDownIcon className="w-3 h-3" />
                        {doc.downloads}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <DocumentTextIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No document activity yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Page Depth Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pages Per Session</CardTitle>
          </CardHeader>
          <CardContent>
            {data.pageDepth.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.pageDepth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="pages" stroke="#6B7280" fontSize={12} />
                    <YAxis stroke="#6B7280" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="sessions" fill="#14B8A7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No page depth data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "teal" | "blue" | "green" | "orange" | "purple" | "pink";
}) {
  const colors = {
    teal: "bg-teal-100 text-teal-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
    pink: "bg-pink-100 text-pink-600",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${colors[color]}`}>{icon}</div>
          <div>
            <p className="text-xs text-gray-500">{title}</p>
            <p className="text-lg font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function formatDuration(seconds: number): string {
  if (!seconds) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}
