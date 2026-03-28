"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, User, Mail, MapPin, Calendar, FileText,
  CheckCircle, XCircle, Shield, Clock, AlertCircle,
  UserCheck, Copy, ExternalLink, Package,
} from "lucide-react";

interface AdminUser { id: string; name: string; email: string; }
interface PackageInfo { id: string; name: string; price: number; currency: string; }
interface RegistrationInfo { id: string; orderNumber: string; }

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
  requestedPackage: PackageInfo | null;
  promoCode: string | null;
  nominatedBy: AdminUser | null;
  nominatedAt: string | null;
  verifiedBy: AdminUser | null;
  verifiedAt: string | null;
  declinedBy: AdminUser | null;
  declinedReason: string | null;
  declinedAt: string | null;
  magicLinkSentAt: string | null;
  magicLinkExpiresAt: string | null;
  magicLinkUsed: boolean;
  completedAt: string | null;
  registration: RegistrationInfo | null;
  createdAt: string;
}

export default function HardshipDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [application, setApplication] = useState<HardshipApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user && params.id) fetchApplication();
  }, [session, params.id]);

  const fetchApplication = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setApplication(data);
      } else {
        router.push("/admin/ambassadors/hardship");
      }
    } catch { router.push("/admin/ambassadors/hardship"); }
    finally { setIsLoading(false); }
  };

  const handleVerify = async () => {
    if (!application) return;
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${application.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to verify");
      fetchApplication();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to verify");
    } finally {
      setIsProcessing(false);
      setShowVerifyModal(false);
    }
  };

  const handleDecline = async () => {
    if (!application || !declineReason.trim()) return;
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/admin/ambassadors/hardship/${application.id}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ declinedReason: declineReason.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to decline");
      fetchApplication();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to decline");
    } finally {
      setIsProcessing(false);
      setShowDeclineModal(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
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
  const formatPrice = (cents: number, currency: string) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 0 }).format(cents / 100);

  const canVerify = application?.status === "NOMINATED" && application?.nominatedBy?.id !== session?.user?.id;
  const canDecline = application?.status && !["COMPLETED", "DECLINED"].includes(application.status);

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
    return <div className="p-8 text-center text-gray-500">Application not found</div>;
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Link href="/admin/ambassadors/hardship" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Hardship Grants
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{application.firstName} {application.lastName}</h1>
            <p className="text-gray-600">{application.applicationNumber}</p>
          </div>
          <span className={`px-4 py-2 text-sm font-medium rounded-full ${getStatusColor(application.status)}`}>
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
              <div className="w-20 h-20 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] font-semibold text-xl shrink-0">
                {application.photoUrl
                  ? <img src={application.photoUrl} alt={`${application.firstName} ${application.lastName}`} className="w-20 h-20 rounded-full object-cover" />
                  : application.firstName[0] + application.lastName[0]}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-600"><User className="w-4 h-4" /> {application.firstName} {application.lastName}</div>
                <div className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4" /> {application.email}</div>
                <div className="flex items-center gap-2 text-gray-600"><Calendar className="w-4 h-4" /> DOB: {new Date(application.dateOfBirth).toLocaleDateString()}</div>
                <div className="flex items-center gap-2 text-gray-600"><MapPin className="w-4 h-4" /> {application.country}</div>
                {application.requestedPackage && (
                  <div className="flex items-center gap-2 text-gray-600"><Package className="w-4 h-4" /> {application.requestedPackage.name} ({formatPrice(application.requestedPackage.price, application.requestedPackage.currency)})</div>
                )}
              </div>
            </div>
          </div>

          {/* Hardship Reason */}
          {application.reason && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Hardship Reason</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{application.reason}</p>
            </div>
          )}

          {/* Promo Code */}
          {application.promoCode && (
            <div className="bg-teal-50 rounded-xl border border-teal-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Promo Code</h2>
              <div className="flex items-center gap-3">
                <code className="text-lg font-mono bg-white px-4 py-2 rounded-lg border border-teal-300 text-teal-800">{application.promoCode}</code>
                <button onClick={() => copyCode(application.promoCode!)} className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50">
                  <Copy className="w-4 h-4 text-gray-600" />
                </button>
                {copiedCode && <span className="text-sm text-green-600">Copied!</span>}
              </div>
              <p className="text-sm text-teal-700 mt-2">This code provides a full discount for the {application.requestedPackage?.name || "selected"} package.</p>
            </div>
          )}

          {/* Magic Link Info */}
          {application.status === "APPROVED" && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Magic Link Status</h2>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  {application.magicLinkUsed ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Clock className="w-4 h-4 text-blue-500" />}
                  <span className="text-gray-700">{application.magicLinkUsed ? "Link has been used" : "Awaiting applicant response"}</span>
                </div>
                {application.magicLinkSentAt && (
                  <p className="text-gray-600">Sent: {new Date(application.magicLinkSentAt).toLocaleString()}</p>
                )}
                {application.magicLinkExpiresAt && (
                  <p className="text-gray-600">Expires: {new Date(application.magicLinkExpiresAt).toLocaleString()}</p>
                )}
              </div>
            </div>
          )}

          {/* Completed Registration */}
          {application.registration && (
            <div className="bg-green-50 rounded-xl border border-green-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Registration Complete</h2>
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">Order: <strong>{application.registration.orderNumber}</strong></span>
                <Link href={`/admin/ambassadors/registrations?order=${application.registration.orderNumber}`} className="text-teal-600 hover:underline flex items-center gap-1">
                  View <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}

          {/* Decline Reason */}
          {application.status === "DECLINED" && application.declinedReason && (
            <div className="bg-red-50 rounded-xl border border-red-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Decline Reason</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{application.declinedReason}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          {(canVerify || canDecline) && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
              <div className="space-y-3">
                {canVerify && (
                  <>
                    <button onClick={() => setShowVerifyModal(true)} disabled={isProcessing}
                      className="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 flex items-center justify-center gap-2">
                      <UserCheck className="w-5 h-5" /> Verify & Approve
                    </button>
                    {application.nominatedBy?.id === session?.user?.id && (
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> You cannot verify your own nomination
                      </p>
                    )}
                  </>
                )}
                {canDecline && (
                  <button onClick={() => setShowDeclineModal(true)} disabled={isProcessing}
                    className="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-300 flex items-center justify-center gap-2">
                    <XCircle className="w-5 h-5" /> Decline
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Approval Timeline */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
            <div className="space-y-4">
              <TimelineItem color="teal" label="Application Created" date={application.createdAt} />
              {application.nominatedAt && (
                <TimelineItem color="amber" label="Nominated" date={application.nominatedAt} admin={application.nominatedBy} />
              )}
              {application.verifiedAt && (
                <TimelineItem color="green" label="Verified & Approved" date={application.verifiedAt} admin={application.verifiedBy} />
              )}
              {application.declinedAt && (
                <TimelineItem color="red" label="Declined" date={application.declinedAt} admin={application.declinedBy} />
              )}
              {application.completedAt && (
                <TimelineItem color="green" label="Registration Completed" date={application.completedAt} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Verify Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowVerifyModal(false)}>
          <div className="bg-white rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Verify Application</h2>
                <p className="text-gray-600">Second admin approval</p>
              </div>
            </div>
            <p className="text-gray-700 mb-4">
              This will generate a promo code and send a magic link to <strong>{application.email}</strong> so they can complete registration.
            </p>
            {application.nominatedBy && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm">
                <div className="flex items-center gap-2 text-amber-800">
                  <Shield className="w-4 h-4" />
                  <span>Nominated by <strong>{application.nominatedBy.name}</strong></span>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setShowVerifyModal(false)} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleVerify} disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-green-300 flex items-center justify-center gap-2">
                {isProcessing ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <CheckCircle className="w-4 h-4" />}
                Verify & Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowDeclineModal(false)}>
          <div className="bg-white rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Decline Application</h2>
                <p className="text-gray-600">This action cannot be undone</p>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for declining *</label>
              <textarea value={declineReason} onChange={(e) => setDeclineReason(e.target.value)}
                rows={3} placeholder="Explain why this application is being declined..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500" required />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setShowDeclineModal(false); setDeclineReason(""); }} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleDecline} disabled={isProcessing || !declineReason.trim()}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-300 flex items-center justify-center gap-2">
                {isProcessing ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <XCircle className="w-4 h-4" />}
                Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimelineItem({ color, label, date, admin }: { color: string; label: string; date: string; admin?: AdminUser | null }) {
  const dotColors: Record<string, string> = {
    teal: "bg-[#14B8A7]", amber: "bg-amber-500", green: "bg-green-500", red: "bg-red-500", blue: "bg-blue-500",
  };
  return (
    <div className="flex items-start gap-3">
      <div className={`w-2 h-2 rounded-full mt-2 ${dotColors[color] || "bg-gray-400"}`} />
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-600">{new Date(date).toLocaleString()}</p>
        {admin && <p className="text-xs text-gray-500">by {admin.name} ({admin.email})</p>}
      </div>
    </div>
  );
}
