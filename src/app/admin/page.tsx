// Force dynamic rendering to avoid database access during build
export const dynamic = 'force-dynamic';

import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UsersIcon, DocumentTextIcon, ChartBarIcon, EnvelopeIcon, DocumentPlusIcon, FolderPlusIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";

async function getStats() {
  const [userCount, blogCount, projectCount, messageCount] = await Promise.all([
    prisma.users.count(),
    prisma.blog_posts.count(),
    prisma.projects.count(),
    prisma.contactSubmission.count(),
  ]);

  return { userCount, blogCount, projectCount, messageCount };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const quickStats = [
    { name: "Total Users", value: stats.userCount, icon: UsersIcon, color: "text-blue-500" },
    { name: "Blog Posts", value: stats.blogCount, icon: DocumentTextIcon, color: "text-purple-500" },
    { name: "Projects", value: stats.projectCount, icon: ChartBarIcon, color: "text-green-500" },
    { name: "Messages", value: stats.messageCount, icon: EnvelopeIcon, color: "text-orange-500" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-gray-100 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">New user registered</span>
                <span className="text-xs text-gray-400">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Blog post published</span>
                <span className="text-xs text-gray-400">5 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">New donation received</span>
                <span className="text-xs text-gray-400">1 day ago</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-4 pt-4">
            <div className="grid grid-cols-2 gap-3">
              <a
                href="/admin/content/blog/new"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#14B8A7] text-white rounded-lg text-sm font-medium hover:bg-[#0D9485] transition-colors"
              >
                <DocumentPlusIcon className="w-4 h-4" />
                New Blog Post
              </a>
              <a
                href="/admin/content/resources/new"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#F97316] text-white rounded-lg text-sm font-medium hover:bg-[#EA580C] transition-colors"
              >
                <FolderPlusIcon className="w-4 h-4" />
                New Resource
              </a>
              <a
                href="/admin/users"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
              >
                <UsersIcon className="w-4 h-4" />
                Manage Users
              </a>
              <a
                href="/admin/settings"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-violet-500 text-white rounded-lg text-sm font-medium hover:bg-violet-600 transition-colors"
              >
                <Cog6ToothIcon className="w-4 h-4" />
                Site Settings
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
