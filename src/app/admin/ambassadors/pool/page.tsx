"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Heart,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  DollarSign,
} from "lucide-react";

interface PoolStats {
  available: number;
  reserved: number;
  used: number;
  totalDonated: number;
  totalUsed: number;
  byPackage: Record<string, {
    name: string;
    available: number;
    reserved: number;
    used: number;
    total: number;
  }>;
  recentCredits: Array<{
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    usedAt: string | null;
    package?: {
      id: string;
      name: string;
    };
    registration: {
      orderNumber: string;
    } | null;
    usedBy: {
      firstName: string;
      lastName: string;
      email: string;
    } | null;
  }>;
}

export default function PoolManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<PoolStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetchStats();
    }
  }, [session]);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/ambassadors/pool");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch pool stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Available Credits",
      value: stats?.available || 0,
      icon: Heart,
      color: "bg-pink-500",
      description: "Ready to be assigned",
    },
    {
      title: "Reserved",
      value: stats?.reserved || 0,
      icon: Clock,
      color: "bg-yellow-500",
      description: "Held for applicants",
    },
    {
      title: "Used",
      value: stats?.used || 0,
      icon: CheckCircle,
      color: "bg-green-500",
      description: "Assigned to members",
    },
    {
      title: "Total Donated",
      value: `$${((stats?.totalDonated || 0) / 100).toFixed(2)}`,
      icon: DollarSign,
      color: "bg-blue-500",
      description: "Total value contributed",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Pay It Forward Pool</h1>
        <p className="text-gray-600">
          Manage sponsored Peace Ambassador spots for those in need
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.title}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Pool Health Indicator */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pool Health</h2>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-pink-400"
                style={{
                  width: `${Math.min(
                    100,
                    ((stats?.available || 0) / Math.max(1, (stats?.available || 0) + (stats?.reserved || 0))) *
                      100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">
              {stats?.available || 0} / {(stats?.available || 0) + (stats?.reserved || 0)} available
            </p>
          </div>
        </div>

        {(stats?.available || 0) < 5 && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-800">Low Pool Balance</p>
              <p className="text-sm text-yellow-700">
                Consider promoting the Pay It Forward program to increase available spots for
                hardship applicants.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Package Breakdown */}
      {stats?.byPackage && Object.keys(stats.byPackage).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Credits by Package</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-3 font-medium">Package</th>
                  <th className="pb-3 font-medium text-center">Available</th>
                  <th className="pb-3 font-medium text-center">Reserved</th>
                  <th className="pb-3 font-medium text-center">Used</th>
                  <th className="pb-3 font-medium text-center">Total</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {Object.entries(stats.byPackage).map(([packageId, data]) => (
                  <tr key={packageId} className="border-b last:border-0">
                    <td className="py-3 font-medium text-gray-900">{data.name}</td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-700">
                        {data.available}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                        {data.reserved}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        {data.used}
                      </span>
                    </td>
                    <td className="py-3 text-center font-semibold">{data.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {stats?.recentCredits?.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No Pay It Forward credits yet</p>
              <p className="text-sm">
                Credits will appear here when members purchase them during registration
              </p>
            </div>
          ) : (
            stats?.recentCredits?.map((credit) => (
              <div key={credit.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      credit.status === "AVAILABLE"
                        ? "bg-pink-100 text-pink-600"
                        : credit.status === "RESERVED"
                        ? "bg-yellow-100 text-yellow-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      ${credit.amount / 100} Credit
                      {credit.package && <span className="text-gray-500 font-normal ml-2">({credit.package.name})</span>}
                    </p>
                    <p className="text-sm text-gray-600">
                      {credit.registration ? (
                        <>From order {credit.registration.orderNumber}</>
                      ) : (
                        <>Manual credit</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                      credit.status === "AVAILABLE"
                        ? "bg-pink-100 text-pink-700"
                        : credit.status === "RESERVED"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {credit.status}
                  </span>
                  {credit.usedBy && (
                    <p className="text-sm text-gray-600 mt-1">
                      Used by {credit.usedBy.firstName} {credit.usedBy.lastName}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
