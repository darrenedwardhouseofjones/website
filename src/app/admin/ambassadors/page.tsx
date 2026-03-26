"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Heart,
  Clock,
  DollarSign,
  Package,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

interface DashboardStats {
  totalAmbassadors: number;
  activeAmbassadors: number;
  pendingRegistrations: number;
  payItForwardPool: number;
  totalRevenue: number;
  pendingHardship: number;
  recentRegistrations: Array<{
    id: string;
    orderNumber: string;
    createdAt: string;
    totalAmount: number;
    paymentStatus: string;
    memberCount: number;
  }>;
}

export default function AmbassadorsDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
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
      const response = await fetch("/api/admin/ambassadors/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
      title: "Total Ambassadors",
      value: stats?.totalAmbassadors || 0,
      icon: Users,
      color: "bg-blue-500",
      href: "/admin/ambassadors/registrations",
    },
    {
      title: "Active Members",
      value: stats?.activeAmbassadors || 0,
      icon: UserCheck,
      color: "bg-green-500",
      href: "/admin/ambassadors/registrations?status=COMPLETED",
    },
    {
      title: "Pay It Forward Pool",
      value: stats?.payItForwardPool || 0,
      icon: Heart,
      color: "bg-pink-500",
      href: "/admin/ambassadors/pool",
    },
    {
      title: "Pending Hardship",
      value: stats?.pendingHardship || 0,
      icon: AlertCircle,
      color: "bg-orange-500",
      href: "/admin/ambassadors/hardship",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Peace Ambassador Dashboard</h1>
        <p className="text-gray-600">Manage registrations, packages, and hardship applications</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            href={stat.href}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.title}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link
          href="/admin/ambassadors/registrations"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-[#14B8A7]/10">
              <Clock className="w-6 h-6 text-[#14B8A7]" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">View Registrations</p>
              <p className="text-sm text-gray-600">
                {stats?.pendingRegistrations || 0} pending review
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/ambassadors/packages"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-purple-100">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Manage Packages</p>
              <p className="text-sm text-gray-600">Edit pricing & tiers</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/ambassadors/hardship"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-orange-100">
              <Heart className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Hardship Applications</p>
              <p className="text-sm text-gray-600">
                {stats?.pendingHardship || 0} awaiting review
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Registrations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Registrations</h2>
            <Link
              href="/admin/ambassadors/registrations"
              className="text-sm text-[#14B8A7] hover:text-[#0D9485]"
            >
              View all →
            </Link>
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {stats?.recentRegistrations?.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No registrations yet
            </div>
          ) : (
            stats?.recentRegistrations?.map((reg) => (
              <Link
                key={reg.id}
                href={`/admin/ambassadors/registrations/${reg.id}`}
                className="p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#14B8A7]/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#14B8A7]" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{reg.orderNumber}</p>
                    <p className="text-sm text-gray-600">
                      {reg.memberCount} member{reg.memberCount !== 1 ? "s" : ""} •{" "}
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    ${(reg.totalAmount / 100).toFixed(2)}
                  </p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      reg.paymentStatus === "COMPLETED"
                        ? "bg-green-100 text-green-700"
                        : reg.paymentStatus === "PENDING"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {reg.paymentStatus}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
