import Link from "next/link";
import { AnalyticsService } from "@/lib/services/analytics-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  UsersIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  GlobeAltIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ArrowRightIcon,
  ChartBarIcon,
  UserGroupIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";

// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  // Fetch analytics data
  const [summary, ambassadorAnalytics] = await Promise.all([
    AnalyticsService.getSummary(30),
    AnalyticsService.getAmbassadorAnalytics(),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Monitor your site performance and ambassador metrics</p>
        </div>
        <div className="text-sm text-gray-500">
          Last 30 days • Updated {new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatCard
          title="Visitors"
          value={summary.visitors.toLocaleString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="teal"
        />
        <StatCard
          title="Page Views"
          value={summary.pageViews.toLocaleString()}
          icon={<EyeIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Downloads"
          value={summary.documentDownloads.toLocaleString()}
          icon={<ArrowDownTrayIcon className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="Countries"
          value={summary.topCountries.length.toString()}
          icon={<GlobeAltIcon className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          title="Ambassadors"
          value={ambassadorAnalytics.overview.total.toLocaleString()}
          icon={<UserGroupIcon className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="Revenue"
          value={`$${(ambassadorAnalytics.revenue.total / 100).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="w-5 h-5" />}
          color="green"
        />
      </div>

      {/* Navigation Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/analytics/traffic">
          <Card className="hover:border-teal-300 hover:shadow-md transition-all cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-teal-100 rounded-lg">
                  <ChartBarIcon className="w-6 h-6 text-teal-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">Traffic Analytics</h3>
                  <p className="text-sm text-gray-500">Visitors, page views, countries</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics/ambassadors">
          <Card className="hover:border-green-300 hover:shadow-md transition-all cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <UserGroupIcon className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">Ambassador Analytics</h3>
                  <p className="text-sm text-gray-500">Registrations, packages, countries</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics/revenue">
          <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CurrencyDollarIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">Revenue Analytics</h3>
                  <p className="text-sm text-gray-500">Income, trends, projections</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics/engagement">
          <Card className="hover:border-purple-300 hover:shadow-md transition-all cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <DocumentArrowDownIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">Engagement</h3>
                  <p className="text-sm text-gray-500">Documents, sessions, behavior</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Insights */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Traffic Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Traffic Overview</span>
              <Link href="/admin/analytics/traffic" className="text-sm text-teal-600 hover:text-teal-700">
                View Details →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.topPages.length > 0 ? (
              <div className="space-y-3">
                {summary.topPages.slice(0, 5).map((page, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                      <span className="text-sm text-gray-900 truncate max-w-[180px]">
                        {page.title || page.path}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">{page.views.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ChartBarIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p className="text-sm">No page views recorded yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ambassador Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Ambassador Overview</span>
              <Link href="/admin/analytics/ambassadors" className="text-sm text-green-600 hover:text-green-700">
                View Details →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">
                  {ambassadorAnalytics.overview.total}
                </p>
                <p className="text-xs text-gray-500">Total Ambassadors</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">
                  {ambassadorAnalytics.overview.newThisMonth}
                </p>
                <p className="text-xs text-gray-500">New This Month</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">
                  {ambassadorAnalytics.overview.active}
                </p>
                <p className="text-xs text-gray-500">Active</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-2xl font-bold text-yellow-600">
                  {ambassadorAnalytics.overview.pendingRegistrations}
                </p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
            </div>

            {ambassadorAnalytics.overview.growthRate !== 0 && (
              <div className="mt-4 flex items-center gap-2">
                {ambassadorAnalytics.overview.growthRate >= 0 ? (
                  <ArrowUpIcon className="w-4 h-4 text-green-500" />
                ) : (
                  <ArrowDownIcon className="w-4 h-4 text-red-500" />
                )}
                <span className={ambassadorAnalytics.overview.growthRate >= 0 ? "text-green-600 text-sm" : "text-red-600 text-sm"}>
                  {Math.abs(ambassadorAnalytics.overview.growthRate).toFixed(1)}% growth
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pay It Forward Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <HeartIcon className="w-5 h-5 text-pink-500" />
              Pay It Forward
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">
                  {ambassadorAnalytics.payItForward.poolSize}
                </p>
                <p className="text-xs text-gray-500">Pool Size</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">
                  {ambassadorAnalytics.payItForward.available}
                </p>
                <p className="text-xs text-gray-500">Available</p>
              </div>
              <div className="text-center p-4 bg-pink-50 rounded-lg">
                <p className="text-2xl font-bold text-pink-600">
                  {ambassadorAnalytics.payItForward.totalSponsored}
                </p>
                <p className="text-xs text-gray-500">Sponsored</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CurrencyDollarIcon className="w-5 h-5 text-green-500" />
                Revenue
              </span>
              <Link href="/admin/analytics/revenue" className="text-sm text-blue-600 hover:text-blue-700">
                View Details →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-xl font-bold text-gray-900">
                  ${(ambassadorAnalytics.revenue.total / 100).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-xl font-bold text-green-600">
                  ${(ambassadorAnalytics.revenue.thisMonth / 100).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">This Month</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-xl font-bold text-blue-600">
                  ${(ambassadorAnalytics.revenue.lastMonth / 100).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Last Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "teal" | "blue" | "green" | "orange" | "purple";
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
