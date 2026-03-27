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
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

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

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Visitors"
          value={summary.visitors.toLocaleString()}
          icon={<UsersIcon className="w-6 h-6" />}
          color="teal"
        />
        <StatCard
          title="Page Views"
          value={summary.pageViews.toLocaleString()}
          icon={<EyeIcon className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="Downloads"
          value={summary.documentDownloads.toLocaleString()}
          icon={<ArrowDownTrayIcon className="w-6 h-6" />}
          color="purple"
        />
        <StatCard
          title="Countries"
          value={summary.topCountries.length.toString()}
          icon={<GlobeAltIcon className="w-6 h-6" />}
          color="orange"
        />
      </div>

      {/* Ambassador Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Ambassadors"
          value={ambassadorAnalytics.overview.total.toLocaleString()}
          subtitle={`${ambassadorAnalytics.overview.active} active`}
          icon={<UsersIcon className="w-6 h-6" />}
          color="teal"
          trend={ambassadorAnalytics.overview.growthRate}
        />
        <StatCard
          title="New This Month"
          value={ambassadorAnalytics.overview.newThisMonth.toString()}
          icon={<ArrowUpIcon className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="Total Revenue"
          value={`$${(ambassadorAnalytics.revenue.total / 100).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="Avg Order Value"
          value={`$${(ambassadorAnalytics.revenue.averageOrderValue / 100).toFixed(2)}`}
          icon={<CurrencyDollarIcon className="w-6 h-6" />}
          color="blue"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.topPages.length > 0 ? (
              <div className="space-y-3">
                {summary.topPages.map((page, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-6">{i + 1}.</span>
                      <span className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                        {page.title || page.path}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">{page.views.toLocaleString()} views</span>
                      <span className="text-gray-400">{page.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No page views recorded yet</p>
            )}
          </CardContent>
        </Card>

        {/* Top Countries */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Visitors by Country</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.topCountries.length > 0 ? (
              <div className="space-y-3">
                {summary.topCountries.map((country, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-6">{i + 1}.</span>
                      <span className="text-sm font-medium text-gray-900">
                        {country.countryName}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">{country.visitors.toLocaleString()}</span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-teal-500 h-2 rounded-full"
                          style={{ width: `${Math.min(country.percentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-gray-400 w-12 text-right">
                        {country.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No country data recorded yet</p>
            )}
          </CardContent>
        </Card>

        {/* Ambassador by Country */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ambassadors by Country</CardTitle>
          </CardHeader>
          <CardContent>
            {ambassadorAnalytics.byCountry.length > 0 ? (
              <div className="space-y-3">
                {ambassadorAnalytics.byCountry.map((country, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-6">{i + 1}.</span>
                      <span className="text-sm font-medium text-gray-900">
                        {country.countryName}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">{country.visitors.toLocaleString()}</span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full"
                          style={{ width: `${Math.min(country.percentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-gray-400 w-12 text-right">
                        {country.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No ambassadors yet</p>
            )}
          </CardContent>
        </Card>

        {/* Package Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Package Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {ambassadorAnalytics.byPackage.length > 0 ? (
              <div className="space-y-3">
                {ambassadorAnalytics.byPackage.map((pkg, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-6">{i + 1}.</span>
                      <span className="text-sm font-medium text-gray-900">{pkg.packageName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">{pkg.count} registrations</span>
                      <span className="text-gray-400">{pkg.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No registrations yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pay It Forward Stats */}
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
              <p className="text-2xl font-bold text-gray-900">
                {ambassadorAnalytics.payItForward.poolSize}
              </p>
              <p className="text-sm text-gray-500">Pool Size</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {ambassadorAnalytics.payItForward.available}
              </p>
              <p className="text-sm text-gray-500">Available</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">
                {ambassadorAnalytics.payItForward.reserved}
              </p>
              <p className="text-sm text-gray-500">Reserved</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">
                {ambassadorAnalytics.payItForward.used}
              </p>
              <p className="text-sm text-gray-500">Used</p>
            </div>
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <p className="text-2xl font-bold text-pink-600">
                {ambassadorAnalytics.payItForward.totalSponsored}
              </p>
              <p className="text-sm text-gray-500">Sponsored</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">
                {ambassadorAnalytics.payItForward.sponsorRate.toFixed(1)}%
              </p>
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
                <p className="text-xl font-bold text-yellow-600">
                  {ambassadorAnalytics.payItForward.hardship.pending}
                </p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-xl font-bold text-green-600">
                  {ambassadorAnalytics.payItForward.hardship.approved}
                </p>
                <p className="text-xs text-gray-500">Approved</p>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <p className="text-xl font-bold text-red-600">
                  {ambassadorAnalytics.payItForward.hardship.denied}
                </p>
                <p className="text-xs text-gray-500">Denied</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-xl font-bold text-blue-600">
                  {ambassadorAnalytics.payItForward.hardship.approvalRate.toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500">Approval Rate</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CurrencyDollarIcon className="w-5 h-5 text-green-500" />
            Revenue Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">
                ${(ambassadorAnalytics.revenue.total / 100).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">Total Revenue</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                ${(ambassadorAnalytics.revenue.thisMonth / 100).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">This Month</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">
                ${(ambassadorAnalytics.revenue.lastMonth / 100).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">Last Month</p>
            </div>
          </div>

          {/* Revenue by Package */}
          <h4 className="text-sm font-medium text-gray-700 mb-4">Revenue by Package</h4>
          <div className="space-y-3">
            {ambassadorAnalytics.revenue.byPackage.map((pkg, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{pkg.packageName}</span>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    ${(pkg.revenue / 100).toLocaleString()}
                  </span>
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${Math.min(pkg.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-gray-400 w-12 text-right">
                    {pkg.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Stat Card Component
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
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
            {trend !== undefined && (
              <p
                className={`text-xs mt-1 flex items-center gap-1 ${
                  trend >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {trend >= 0 ? (
                  <ArrowUpIcon className="w-3 h-3" />
                ) : (
                  <ArrowDownIcon className="w-3 h-3" />
                )}
                {Math.abs(trend).toFixed(1)}%
              </p>
            )}
          </div>
          <div className={`p-3 rounded-lg ${colors[color]}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}
