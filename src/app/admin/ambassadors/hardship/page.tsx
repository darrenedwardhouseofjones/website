"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Calendar,
  MapPin,
  FileText,
} from "lucide-react";

interface HardshipApplication {
  id: string;
  applicationNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  country: string;
  photoUrl: string | null;
  reason: string;
  status: string;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
}

export default function HardshipQueuePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [applications, setApplications] = useState<HardshipApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetchApplications();
    }
  }, [session, statusFilter]);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(search && { search }),
      });

      const response = await fetch(`/api/admin/ambassadors/hardship?${params}`);
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications);
      }
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "UNDER_REVIEW":
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case "APPROVED":
      case "CREDIT_ASSIGNED":
      case "COMPLETED":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "DECLINED":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "UNDER_REVIEW":
        return "bg-blue-100 text-blue-700";
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "CREDIT_ASSIGNED":
        return "bg-teal-100 text-teal-700";
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "DECLINED":
        return "bg-red-100 text-red-700";
      case "MORE_INFO":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Hardship Applications</h1>
        <p className="text-gray-600">
          Review and approve applications for sponsored Peace Ambassador spots
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { status: "PENDING", label: "Pending", color: "bg-yellow-500" },
          { status: "UNDER_REVIEW", label: "In Review", color: "bg-blue-500" },
          { status: "APPROVED", label: "Approved", color: "bg-green-500" },
          { status: "DECLINED", label: "Declined", color: "bg-red-500" },
        ].map((stat) => (
          <button
            key={stat.status}
            onClick={() => setStatusFilter(statusFilter === stat.status ? "all" : stat.status)}
            className={`p-4 rounded-xl border ${
              statusFilter === stat.status
                ? "border-[#14B8A7] bg-[#14B8A7]/5"
                : "border-gray-100 bg-white"
            } shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${stat.color}`}></div>
              <span className="text-sm text-gray-600">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {applications.filter((a) => a.status === stat.status).length}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchApplications()}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]"
              />
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]"
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="CREDIT_ASSIGNED">Credit Assigned</option>
            <option value="COMPLETED">Completed</option>
            <option value="DECLINED">Declined</option>
            <option value="MORE_INFO">More Info Requested</option>
          </select>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        {applications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
            <p className="text-gray-600">
              {statusFilter !== "all"
                ? `No ${statusFilter.toLowerCase().replace(/_/g, " ")} applications`
                : "No hardship applications have been submitted yet"}
            </p>
          </div>
        ) : (
          applications.map((app) => (
            <Link
              key={app.id}
              href={`/admin/ambassadors/hardship/${app.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-14 h-14 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] font-semibold text-lg shrink-0">
                  {app.photoUrl ? (
                    <img
                      src={app.photoUrl}
                      alt={`${app.firstName} ${app.lastName}`}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    app.firstName[0] + app.lastName[0]
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {app.firstName} {app.lastName}
                      </h3>
                      <p className="text-sm text-gray-600">{app.email}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        app.status
                      )}`}
                    >
                      {getStatusIcon(app.status)}
                      {formatStatus(app.status)}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{app.reason}</p>

                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(app.dateOfBirth).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {app.country}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Applied {new Date(app.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
