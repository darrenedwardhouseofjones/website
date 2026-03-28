"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search, Clock, CheckCircle, XCircle, AlertCircle,
  Calendar, MapPin, FileText, Plus, UserCheck, Shield,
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
  reason: string | null;
  status: string;
  nominatedBy: string | null;
  nominatedAt: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  promoCode: string | null;
  createdAt: string;
}

interface NominateFormData {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  country: string;
  requestedPackageId: string;
  reason: string;
}

interface AmbassadorPackage {
  id: string;
  name: string;
  price: number;
  currency: string;
}

export default function HardshipQueuePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [applications, setApplications] = useState<HardshipApplication[]>([]);
  const [packages, setPackages] = useState<AmbassadorPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showNominateModal, setShowNominateModal] = useState(false);
  const [nominateForm, setNominateForm] = useState<NominateFormData>({
    firstName: "", lastName: "", email: "", dateOfBirth: "", country: "",
    requestedPackageId: "", reason: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [nominateError, setNominateError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) { fetchApplications(); fetchPackages(); }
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
    } finally { setIsLoading(false); }
  };

  const fetchPackages = async () => {
    try {
      const response = await fetch("/api/admin/ambassadors/packages");
      if (response.ok) {
        const data = await response.json();
        setPackages(data.packages || []);
      }
    } catch (error) {
      console.error("Failed to fetch packages:", error);
    }
  };

  const handleNominate = async () => {
    setSubmitting(true);
    setNominateError(null);
    try {
      const response = await fetch("/api/admin/ambassadors/hardship/nominate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nominateForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to nominate");
      setShowNominateModal(false);
      setNominateForm({ firstName: "", lastName: "", email: "", dateOfBirth: "", country: "", requestedPackageId: "", reason: "" });
      fetchApplications();
    } catch (error) {
      setNominateError(error instanceof Error ? error.message : "Failed to nominate");
    } finally { setSubmitting(false); }
  };

  const getStatusIcon = (s: string) => {
    switch (s) {
      case "NOMINATED": return <UserCheck className="w-4 h-4 text-amber-500" />;
      case "PENDING": return <Clock className="w-4 h-4 text-yellow-500" />;
      case "UNDER_REVIEW": return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case "APPROVED": case "CREDIT_ASSIGNED": case "COMPLETED": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "DECLINED": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case "NOMINATED": return "bg-amber-100 text-amber-700";
      case "PENDING": return "bg-yellow-100 text-yellow-700";
      case "UNDER_REVIEW": return "bg-blue-100 text-blue-700";
      case "APPROVED": return "bg-green-100 text-green-700";
      case "CREDIT_ASSIGNED": return "bg-teal-100 text-teal-700";
      case "COMPLETED": return "bg-green-100 text-green-700";
      case "DECLINED": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const formatStatus = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());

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
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hardship Grants</h1>
          <p className="text-gray-600">Nominate, verify, and manage hardship applications</p>
        </div>
        <button
          onClick={() => setShowNominateModal(true)}
          className="bg-[#14B8A7] text-white px-4 py-2 rounded-lg hover:bg-[#0D9485] transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nominate Applicant
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { status: "NOMINATED", label: "Nominated", color: "bg-amber-500" },
          { status: "PENDING", label: "Pending", color: "bg-yellow-500" },
          { status: "APPROVED", label: "Approved", color: "bg-green-500" },
          { status: "COMPLETED", label: "Completed", color: "bg-teal-500" },
          { status: "DECLINED", label: "Declined", color: "bg-red-500" },
        ].map((stat) => (
          <button
            key={stat.status}
            onClick={() => setStatusFilter(statusFilter === stat.status ? "all" : stat.status)}
            className={`p-4 rounded-xl border ${statusFilter === stat.status ? "border-[#14B8A7] bg-[#14B8A7]/5" : "border-gray-100 bg-white"} shadow-sm hover:shadow-md transition-shadow`}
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
              <input type="text" placeholder="Search by name or email..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchApplications()}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]" />
            </div>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]">
            <option value="all">All Status</option>
            <option value="NOMINATED">Nominated</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="COMPLETED">Completed</option>
            <option value="DECLINED">Declined</option>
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
              {statusFilter !== "all" ? `No ${formatStatus(statusFilter)} applications` : "No hardship applications yet. Click 'Nominate Applicant' to create one."}
            </p>
          </div>
        ) : (
          applications.map((app) => (
            <Link key={app.id} href={`/admin/ambassadors/hardship/${app.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] font-semibold text-lg shrink-0">
                  {app.photoUrl ? <img src={app.photoUrl} alt={`${app.firstName} ${app.lastName}`} className="w-14 h-14 rounded-full object-cover" />
                    : app.firstName[0] + app.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{app.firstName} {app.lastName}</h3>
                      <p className="text-sm text-gray-600">{app.email}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(app.status)}`}>
                      {getStatusIcon(app.status)} {formatStatus(app.status)}
                    </span>
                  </div>
                  {app.reason && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{app.reason}</p>}
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    {app.nominatedAt && (
                      <div className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Nominated {new Date(app.nominatedAt).toLocaleDateString()}</div>
                    )}
                    <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> DOB: {new Date(app.dateOfBirth).toLocaleDateString()}</div>
                    <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {app.country}</div>
                    {app.promoCode && <div className="flex items-center gap-1 text-teal-600 font-mono">{app.promoCode}</div>}
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Nominate Modal */}
      {showNominateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNominateModal(false)}>
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Nominate for Hardship Grant</h2>
            <p className="text-sm text-gray-600 mb-4">
              By nominating, you are vouching for this person (first approval). A second admin will need to verify.
            </p>
            {nominateError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{nominateError}</div>
            )}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input type="text" value={nominateForm.firstName} onChange={(e) => setNominateForm({ ...nominateForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input type="text" value={nominateForm.lastName} onChange={(e) => setNominateForm({ ...nominateForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={nominateForm.email} onChange={(e) => setNominateForm({ ...nominateForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                  <input type="date" value={nominateForm.dateOfBirth} onChange={(e) => setNominateForm({ ...nominateForm, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                  <input type="text" value={nominateForm.country} onChange={(e) => setNominateForm({ ...nominateForm, country: e.target.value })}
                    placeholder="e.g. US, GB, KE" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Package *</label>
                <select value={nominateForm.requestedPackageId} onChange={(e) => setNominateForm({ ...nominateForm, requestedPackageId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required>
                  <option value="">Select package</option>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
                <textarea value={nominateForm.reason} onChange={(e) => setNominateForm({ ...nominateForm, reason: e.target.value })}
                  rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]"
                  placeholder="Why are you nominating this person?" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowNominateModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleNominate} disabled={submitting || !nominateForm.firstName || !nominateForm.lastName || !nominateForm.email || !nominateForm.requestedPackageId}
                className="flex-1 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50 flex items-center justify-center gap-2">
                {submitting ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span> : <UserCheck className="w-4 h-4" />}
                Nominate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
