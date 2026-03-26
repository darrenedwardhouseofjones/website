"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  MapPin,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Heart,
  AlertCircle,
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
  photoPath: string | null;
  reason: string;
  documents: Array<{ path: string; name: string }> | null;
  status: string;
  reviewNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
  assignedCredit: {
    id: string;
    amount: number;
    createdAt: string;
  } | null;
}

export default function HardshipDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [application, setApplication] = useState<HardshipApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reviewNotes, setReviewNotes] = useState("");
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [availableCredits, setAvailableCredits] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user && params.id) {
      fetchApplication();
      fetchAvailableCredits();
    }
  }, [session, params.id]);

  const fetchApplication = async () => {
    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setApplication(data);
        setReviewNotes(data.reviewNotes || "");
      } else {
        router.push("/admin/ambassadors/hardship");
      }
    } catch (error) {
      console.error("Failed to fetch application:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAvailableCredits = async () => {
    try {
      const response = await fetch("/api/admin/ambassadors/pool");
      if (response.ok) {
        const data = await response.json();
        setAvailableCredits(data.available);
      }
    } catch (error) {
      console.error("Failed to fetch pool:", error);
    }
  };

  const handleApprove = async () => {
    if (!application) return;
    setIsProcessing(true);

    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${application.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes }),
      });

      if (response.ok) {
        router.push("/admin/ambassadors/hardship");
      } else {
        const data = await response.json();
        alert(data.error || "Failed to approve application");
      }
    } catch (error) {
      console.error("Failed to approve:", error);
      alert("Failed to approve application");
    } finally {
      setIsProcessing(false);
      setShowApproveModal(false);
    }
  };

  const handleDecline = async () => {
    if (!application || !confirm("Are you sure you want to decline this application?")) return;
    setIsProcessing(true);

    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${application.id}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes }),
      });

      if (response.ok) {
        router.push("/admin/ambassadors/hardship");
      } else {
        const data = await response.json();
        alert(data.error || "Failed to decline application");
      }
    } catch (error) {
      console.error("Failed to decline:", error);
      alert("Failed to decline application");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "UNDER_REVIEW":
        return "bg-blue-100 text-blue-700";
      case "APPROVED":
      case "CREDIT_ASSIGNED":
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "DECLINED":
        return "bg-red-100 text-red-700";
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

  if (!application) {
    return (
      <div className="p-8 text-center text-gray-500">
        Application not found
      </div>
    );
  }

  const isPending = application.status === "PENDING" || application.status === "UNDER_REVIEW";

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/ambassadors/hardship"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applications
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {application.firstName} {application.lastName}
            </h1>
            <p className="text-gray-600">{application.applicationNumber}</p>
          </div>
          <span
            className={`px-4 py-2 text-sm font-medium rounded-full ${getStatusColor(
              application.status
            )}`}
          >
            {formatStatus(application.status)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Applicant Information</h2>
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] font-semibold text-2xl shrink-0">
                {application.photoUrl ? (
                  <img
                    src={application.photoUrl}
                    alt={`${application.firstName} ${application.lastName}`}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  application.firstName[0] + application.lastName[0]
                )}
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  {application.firstName} {application.lastName}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  {application.email}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  {new Date(application.dateOfBirth).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  {application.country}
                </div>
              </div>
            </div>
          </div>

          {/* Hardship Reason */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Hardship Reason</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{application.reason}</p>
          </div>

          {/* Supporting Documents */}
          {application.documents && application.documents.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Supporting Documents</h2>
              <div className="space-y-2">
                {application.documents.map((doc, i) => (
                  <a
                    key={i}
                    href={doc.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <FileText className="w-5 h-5 text-gray-500" />
                    <span className="text-gray-700">{doc.name || `Document ${i + 1}`}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Review Notes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Review Notes</h2>
            <textarea
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              disabled={!isPending}
              rows={4}
              placeholder="Add notes about this application..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7] disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pool Status */}
          <div className="bg-pink-50 rounded-xl border border-pink-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-pink-500" />
              <h2 className="text-lg font-semibold text-gray-900">Pay It Forward Pool</h2>
            </div>
            <p className="text-3xl font-bold text-pink-600 mb-2">{availableCredits}</p>
            <p className="text-sm text-gray-600">sponsored spots available</p>
          </div>

          {/* Actions */}
          {isPending && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={() => setShowApproveModal(true)}
                  disabled={availableCredits === 0}
                  className="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Approve & Assign Credit
                </button>
                {availableCredits === 0 && (
                  <p className="text-sm text-orange-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    No credits available in pool
                  </p>
                )}
                <button
                  onClick={handleDecline}
                  disabled={isProcessing}
                  className="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-300 flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  Decline Application
                </button>
              </div>
            </div>
          )}

          {/* Credit Info (if assigned) */}
          {application.assignedCredit && (
            <div className="bg-green-50 rounded-xl border border-green-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Credit</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Credit ID</span>
                  <span className="font-mono text-gray-900">{application.assignedCredit.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount</span>
                  <span className="text-gray-900">
                    ${(application.assignedCredit.amount / 100).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Assigned</span>
                  <span className="text-gray-900">
                    {new Date(application.assignedCredit.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-[#14B8A7] mt-2"></div>
                <div>
                  <p className="font-medium text-gray-900">Application Submitted</p>
                  <p className="text-sm text-gray-600">
                    {new Date(application.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {application.reviewedAt && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                  <div>
                    <p className="font-medium text-gray-900">Reviewed</p>
                    <p className="text-sm text-gray-600">
                      {new Date(application.reviewedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Approve Application</h2>
                <p className="text-gray-600">Assign a Pay It Forward credit</p>
              </div>
            </div>

            <p className="text-gray-700 mb-4">
              This will assign an available Pay It Forward credit to {application.firstName}{" "}
              {application.lastName} and create their Peace Ambassador profile.
            </p>

            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800">
                <strong>{availableCredits}</strong> credits available in pool
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowApproveModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-green-300"
              >
                {isProcessing ? "Processing..." : "Confirm Approval"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
