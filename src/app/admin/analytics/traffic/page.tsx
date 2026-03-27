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
  UsersIcon,
  EyeIcon,
  GlobeAltIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

interface TrafficData {
  visitors: number;
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  avgSessionDuration: number;
  topPages: Array<{
    path: string;
    title: string | null;
    views: number;
    percentage: number;
    uniqueVisitors: number;
    bounceRate: number | null;
    avgDuration: number | null;
  }>;
  topCountries: Array<{
    countryCode: string;
    countryName: string;
    visitors: number;
    percentage: number;
  }>;
  trafficSources: {
    direct: number;
    google: number;
    social: number;
    referral: number;
  };
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  visitorsOverTime: Array<{
    date: string;
    visitors: number;
    pageViews: number;
  }>;
}

const COLORS = ["#14B8A7", "#3B82F6", "#F97316", "#8B5CF6", "#EC4899"];

export default function TrafficAnalyticsPage() {
  const [data, setData] = useState<TrafficData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("30");

  useEffect(() => {
    fetch(`/api/admin/analytics/traffic?days=${timeRange}`)
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch traffic data:", err);
        setLoading(false);
      });
  }, [timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load analytics data</p>
      </div>
    );
  }

  const trafficSourceData = [
    { name: "Direct", value: data.trafficSources.direct, color: "#14B8A7" },
    { name: "Google", value: data.trafficSources.google, color: "#3B82F6" },
    { name: "Social", value: data.trafficSources.social, color: "#F97316" },
    { name: "Referral", value: data.trafficSources.referral, color: "#8B5CF6" },
  ].filter((d) => d.value > 0);

  const deviceData = [
    { name: "Desktop", value: data.deviceBreakdown.desktop, color: "#14B8A7" },
    { name: "Mobile", value: data.deviceBreakdown.mobile, color: "#3B82F6" },
    { name: "Tablet", value: data.deviceBreakdown.tablet, color: "#F97316" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/analytics"
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            ← Back to Overview
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-100 rounded-lg">
          <ChartBarIcon className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Traffic Analytics</h1>
          <p className="text-gray-600">Monitor visitor activity and page performance</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Visitors"
          value={data.visitors.toLocaleString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="teal"
        />
        <StatCard
          title="Page Views"
          value={data.pageViews.toLocaleString()}
          icon={<EyeIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Unique Visitors"
          value={data.uniqueVisitors.toLocaleString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="Countries"
          value={data.topCountries.length.toString()}
          icon={<GlobeAltIcon className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          title="Bounce Rate"
          value={`${data.bounceRate.toFixed(1)}%`}
          icon={<ArrowTrendingUpIcon className="w-5 h-5" />}
          color="red"
        />
        <StatCard
          title="Avg. Session"
          value={formatDuration(data.avgSessionDuration)}
          icon={<ClockIcon className="w-5 h-5" />}
          color="green"
        />
      </div>

      {/* Visitors Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Visitors Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {data.visitorsOverTime && data.visitorsOverTime.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.visitorsOverTime}>
                  <defs>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#14B8A7" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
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
                    dataKey="visitors"
                    stroke="#14B8A7"
                    fillOpacity={1}
                    fill="url(#colorVisitors)"
                    name="Visitors"
                  />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    stroke="#3B82F6"
                    fillOpacity={1}
                    fill="url(#colorPageViews)"
                    name="Page Views"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <ChartBarIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No visitor data recorded yet</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Traffic Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Traffic Sources</CardTitle>
          </CardHeader>
          <CardContent>
            {trafficSourceData.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trafficSourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {trafficSourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {trafficSourceData.map((source) => (
                    <div key={source.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: source.color }}
                      />
                      <span className="text-sm text-gray-600">
                        {source.name}: {source.value.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No traffic source data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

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
                    <BarChart data={deviceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis type="number" stroke="#6B7280" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="#6B7280" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {deviceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No device data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            {data.topPages.length > 0 ? (
              <div className="space-y-3">
                {data.topPages.slice(0, 10).map((page, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                      <div>
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[200px] block">
                          {page.title || page.path}
                        </span>
                        <span className="text-xs text-gray-400">{page.path}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900">
                        {page.views.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-400 block">
                        {page.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No page views recorded yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Visitors by Country */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Visitors by Country</CardTitle>
          </CardHeader>
          <CardContent>
            {data.topCountries.length > 0 ? (
              <div className="space-y-3">
                {data.topCountries.slice(0, 10).map((country, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                      <span className="text-sm font-medium text-gray-900">
                        {country.countryName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-teal-500 h-2 rounded-full"
                          style={{ width: `${Math.min(country.percentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {country.visitors.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No country data recorded yet</p>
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
  color: "teal" | "blue" | "green" | "orange" | "purple" | "red";
}) {
  const colors = {
    teal: "bg-teal-100 text-teal-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
    red: "bg-red-100 text-red-600",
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
