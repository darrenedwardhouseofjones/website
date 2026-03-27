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
  Treemap,
  ComposedChart,
} from "recharts";
import {
  UsersIcon,
  GlobeAltIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

interface AmbassadorAnalytics {
  overview: {
    total: number;
    active: number;
    newThisMonth: number;
    pendingRegistrations: number;
    growthRate: number;
  };
  byCountry: Array<{
    countryCode: string;
    countryName: string;
    visitors: number;
    percentage: number;
  }>;
  byPackage: Array<{
    packageId: string;
    packageName: string;
    count: number;
    percentage: number;
    revenue: number;
  }>;
  payItForward: {
    poolSize: number;
    available: number;
    reserved: number;
    used: number;
    totalSponsored: number;
    waitlistSize: number;
    sponsorRate: number;
    hardship: {
      pending: number;
      approved: number;
      denied: number;
      approvalRate: number;
    };
  };
  revenue: {
    total: number;
    thisMonth: number;
    lastMonth: number;
    averageOrderValue: number;
    byPackage: Array<{
      packageName: string;
      revenue: number;
      percentage: number;
    }>;
  };
  registrationsOverTime: Array<{
    date: string;
    count: number;
  }>;
}

const COLORS = ["#14B8A7", "#3B82F6", "#F97316", "#8B5CF6", "#EC4899", "#10B981", "#6366F1", "#F59E0B"];

export default function AmbassadorAnalyticsPage() {
  const [data, setData] = useState<AmbassadorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/ambassadors")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch ambassador data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load ambassador data</p>
      </div>
    );
  }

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
        <div className="p-2 bg-green-100 rounded-lg">
          <UserGroupIcon className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ambassador Analytics</h1>
          <p className="text-gray-600">Track registrations, packages, and geographic distribution</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Ambassadors"
          value={data.overview.total.toLocaleString()}
          subtitle={`${data.overview.active} active`}
          icon={<UsersIcon className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="New This Month"
          value={data.overview.newThisMonth.toString()}
          icon={<ArrowTrendingUpIcon className="w-5 h-5" />}
          color="teal"
          trend={data.overview.growthRate}
        />
        <StatCard
          title="Pending"
          value={data.overview.pendingRegistrations.toString()}
          icon={<ClipboardDocumentListIcon className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          title="Countries"
          value={data.byCountry.length.toString()}
          icon={<GlobeAltIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Total Revenue"
          value={`$${(data.revenue.total / 100).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="w-5 h-5" />}
          color="purple"
        />
      </div>

      {/* Registrations Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registrations Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {data.registrationsOverTime && data.registrationsOverTime.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.registrationsOverTime}>
                  <defs>
                    <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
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
                    dataKey="count"
                    stroke="#10B981"
                    fillOpacity={1}
                    fill="url(#colorRegistrations)"
                    name="Registrations"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <UserGroupIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No registration data yet</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Country Distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Ambassadors by Country - Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ambassadors by Country</CardTitle>
          </CardHeader>
          <CardContent>
            {data.byCountry.length > 0 ? (
              <>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.byCountry.slice(0, 10)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis type="number" stroke="#6B7280" fontSize={12} />
                      <YAxis
                        dataKey="countryName"
                        type="category"
                        stroke="#6B7280"
                        fontSize={12}
                        width={100}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #E5E7EB",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="visitors" radius={[0, 4, 4, 0]}>
                        {data.byCountry.slice(0, 10).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">All Countries</h4>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {data.byCountry.map((country, i) => (
                      <div key={i} className="flex items-center justify-between py-1">
                        <span className="text-sm text-gray-600">{country.countryName}</span>
                        <span className="text-sm font-medium text-gray-900">{country.visitors}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <GlobeAltIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>No ambassadors yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Country Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Geographic Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {data.byCountry.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.byCountry.slice(0, 8)}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="visitors"
                        nameKey="countryName"
                      >
                        {data.byCountry.slice(0, 8).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {data.byCountry.slice(0, 8).map((country, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-sm text-gray-600 truncate">
                        {country.countryName}: {country.percentage.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No geographic data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Package Distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Package Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {data.byPackage.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.byPackage}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="count"
                        nameKey="packageName"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        labelLine={false}
                      >
                        {data.byPackage.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {data.byPackage.map((pkg, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-sm font-medium text-gray-900">{pkg.packageName}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-600">{pkg.count} registrations</span>
                        <span className="text-gray-400">{pkg.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <ClipboardDocumentListIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>No registrations yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue by Package */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue by Package</CardTitle>
          </CardHeader>
          <CardContent>
            {data.revenue.byPackage.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.revenue.byPackage}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="packageName" stroke="#6B7280" fontSize={10} />
                      <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(v) => `$${v / 100}`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #E5E7EB",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`$${(value / 100).toLocaleString()}`, "Revenue"]}
                      />
                      <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">
                      ${(data.revenue.total / 100).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Total Revenue</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-green-600">
                      ${(data.revenue.thisMonth / 100).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">This Month</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-blue-600">
                      ${(data.revenue.averageOrderValue / 100).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">Avg Order</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <CurrencyDollarIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>No revenue data yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pay It Forward Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <HeartIcon className="w-5 h-5 text-pink-500" />
            Pay It Forward Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{data.payItForward.poolSize}</p>
              <p className="text-sm text-gray-500">Pool Size</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{data.payItForward.available}</p>
              <p className="text-sm text-gray-500">Available</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{data.payItForward.reserved}</p>
              <p className="text-sm text-gray-500">Reserved</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{data.payItForward.used}</p>
              <p className="text-sm text-gray-500">Used</p>
            </div>
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <p className="text-2xl font-bold text-pink-600">{data.payItForward.totalSponsored}</p>
              <p className="text-sm text-gray-500">Sponsored</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">{data.payItForward.sponsorRate.toFixed(1)}%</p>
              <p className="text-sm text-gray-500">Sponsor Rate</p>
            </div>
          </div>

          {/* Hardship Applications */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-medium text-gray-700 mb-4 flex items-center gap-2">
              <ClipboardDocumentListIcon className="w-4 h-4" />
              Hardship Applications
            </h4>
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <p className="text-xl font-bold text-yellow-600">{data.payItForward.hardship.pending}</p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-xl font-bold text-green-600">{data.payItForward.hardship.approved}</p>
                <p className="text-xs text-gray-500">Approved</p>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <p className="text-xl font-bold text-red-600">{data.payItForward.hardship.denied}</p>
                <p className="text-xs text-gray-500">Denied</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-xl font-bold text-blue-600">{data.payItForward.hardship.approvalRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-500">Approval Rate</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  trend,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  color: "teal" | "blue" | "green" | "orange" | "purple";
  trend?: number;
}) {
  const colors = {
    teal: "bg-teal-100 text-teal-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${colors[color]}`}>{icon}</div>
          <div>
            <p className="text-xs text-gray-500">{title}</p>
            <p className="text-lg font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
            {trend !== undefined && (
              <p
                className={`text-xs flex items-center gap-1 ${
                  trend >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {trend >= 0 ? (
                  <ArrowTrendingUpIcon className="w-3 h-3" />
                ) : (
                  <ArrowTrendingDownIcon className="w-3 h-3" />
                )}
                {Math.abs(trend).toFixed(1)}%
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
