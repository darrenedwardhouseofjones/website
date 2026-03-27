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
  ComposedChart,
  Legend,
} from "recharts";
import {
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ChartBarIcon,
  CalculatorIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

interface RevenueAnalytics {
  overview: {
    totalRevenue: number;
    thisMonth: number;
    lastMonth: number;
    monthlyGrowth: number;
    averageOrderValue: number;
    totalTransactions: number;
  };
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    transactions: number;
  }>;
  byPackage: Array<{
    packageName: string;
    revenue: number;
    count: number;
    percentage: number;
  }>;
  byCountry: Array<{
    countryName: string;
    revenue: number;
    count: number;
    percentage: number;
  }>;
  mrr: {
    current: number;
    projected: number;
    churnRate: number;
  };
}

const COLORS = ["#10B981", "#3B82F6", "#F97316", "#8B5CF6", "#EC4899", "#14B8A7"];

export default function RevenueAnalyticsPage() {
  const [data, setData] = useState<RevenueAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/revenue")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch revenue data:", err);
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
        <p className="text-gray-500">Failed to load revenue data</p>
      </div>
    );
  }

  const growthPositive = data.overview.monthlyGrowth >= 0;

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
          <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Revenue Analytics</h1>
          <p className="text-gray-600">Track income, trends, and financial projections</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Revenue"
          value={`$${(data.overview.totalRevenue / 100).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="This Month"
          value={`$${(data.overview.thisMonth / 100).toLocaleString()}`}
          icon={<BanknotesIcon className="w-5 h-5" />}
          color="teal"
        />
        <StatCard
          title="Last Month"
          value={`$${(data.overview.lastMonth / 100).toLocaleString()}`}
          icon={<ChartBarIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Growth"
          value={`${Math.abs(data.overview.monthlyGrowth).toFixed(1)}%`}
          icon={growthPositive ? <ArrowTrendingUpIcon className="w-5 h-5" /> : <ArrowTrendingDownIcon className="w-5 h-5" />}
          color={growthPositive ? "green" : "red"}
          trend={data.overview.monthlyGrowth}
        />
        <StatCard
          title="Avg Order"
          value={`$${(data.overview.averageOrderValue / 100).toFixed(2)}`}
          icon={<CalculatorIcon className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="Transactions"
          value={data.overview.totalTransactions.toLocaleString()}
          icon={<ChartBarIcon className="w-5 h-5" />}
          color="orange"
        />
      </div>

      {/* Revenue Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {data.monthlyRevenue && data.monthlyRevenue.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data.monthlyRevenue}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                  <YAxis
                    yAxisId="left"
                    stroke="#6B7280"
                    fontSize={12}
                    tickFormatter={(v) => `$${v / 100}k`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#6B7280"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #E5E7EB",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === "Revenue") {
                        return [`$${(value / 100).toLocaleString()}`, name];
                      }
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10B981"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    name="Revenue"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="transactions"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: "#3B82F6", strokeWidth: 2 }}
                    name="Transactions"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <CurrencyDollarIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p>No revenue data recorded yet</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue by Package */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue by Package</CardTitle>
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
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="revenue"
                        nameKey="packageName"
                      >
                        {data.byPackage.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`$${(value / 100).toLocaleString()}`, "Revenue"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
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
                        <span className="text-gray-900 font-medium">
                          ${(pkg.revenue / 100).toLocaleString()}
                        </span>
                        <span className="text-gray-400">{pkg.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No package data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue by Country */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue by Country</CardTitle>
          </CardHeader>
          <CardContent>
            {data.byCountry.length > 0 ? (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.byCountry.slice(0, 8)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis
                        type="number"
                        stroke="#6B7280"
                        fontSize={12}
                        tickFormatter={(v) => `$${v / 100}`}
                      />
                      <YAxis
                        dataKey="countryName"
                        type="category"
                        stroke="#6B7280"
                        fontSize={12}
                        width={100}
                      />
                      <Tooltip
                        formatter={(value: number) => [`$${(value / 100).toLocaleString()}`, "Revenue"]}
                      />
                      <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                        {data.byCountry.slice(0, 8).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t">
                  {data.byCountry.slice(0, 8).map((country, i) => (
                    <div key={i} className="flex items-center justify-between py-1">
                      <span className="text-sm text-gray-600">{country.countryName}</span>
                      <span className="text-sm font-medium text-gray-900">
                        ${(country.revenue / 100).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p>No country data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* MRR Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Recurring Revenue (MRR)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center p-6 bg-green-50 rounded-xl">
              <p className="text-3xl font-bold text-green-600">
                ${(data.mrr.current / 100).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600 mt-1">Current MRR</p>
            </div>
            <div className="text-center p-6 bg-blue-50 rounded-xl">
              <p className="text-3xl font-bold text-blue-600">
                ${(data.mrr.projected / 100).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600 mt-1">Projected Next Month</p>
            </div>
            <div className="text-center p-6 bg-orange-50 rounded-xl">
              <p className="text-3xl font-bold text-orange-600">
                {data.mrr.churnRate.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600 mt-1">Churn Rate</p>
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
  icon,
  color,
  trend,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "teal" | "blue" | "green" | "orange" | "purple" | "red";
  trend?: number;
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
