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
  DollarSign,
  CreditCard,
  Heart,
  Download,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  CloudOff,
  Cloud,
} from "lucide-react";

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  country: string;
  photoUrl: string | null;
  status: string;
  isVerified: boolean;
  peaceAmbassadorNumber: string | null;
  portalSyncStatus: string | null;
  portalSyncError: string | null;
  portalSyncedAt: string | null;
}

interface Registration {
  id: string;
  orderNumber: string;
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  paymentMethod: string | null;
  stripePaymentId: string | null;
  paypalOrderId: string | null;
  payItForwardQty: number;
  payItForwardAmt: number;
  createdAt: string;
  paidAt: string | null;
  package: {
    id: string;
    name: string;
    slug: string;
    description: string;
    adults: number;
    children: number;
  };
  members: Member[];
}

export default function RegistrationDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryingMemberId, setRetryingMemberId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user && params.id) {
      fetchRegistration();
    }
  }, [session, params.id]);

  const fetchRegistration = async () => {
    try {
      const response = await fetch(`/api/admin/ambassadors/registrations/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setRegistration(data);
      } else {
        router.push("/admin/ambassadors/registrations");
      }
    } catch (error) {
      console.error("Failed to fetch registration:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "PROCESSING":
        return "bg-blue-100 text-blue-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPortalSyncIcon = (syncStatus: string | null) => {
    switch (syncStatus) {
      case "SYNCED":
        return <Cloud className="w-4 h-4 text-green-500" />;
      case "SYNCING":
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case "FAILED":
        return <CloudOff className="w-4 h-4 text-red-500" />;
      case "PENDING":
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getPortalSyncColor = (syncStatus: string | null) => {
    switch (syncStatus) {
      case "SYNCED":
        return "bg-green-100 text-green-700";
      case "SYNCING":
        return "bg-blue-100 text-blue-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      case "PENDING":
      default:
        return "bg-gray-100 text-gray-500";
    }
  };

  const handleRetrySync = async (memberId: string) => {
    setRetryingMemberId(memberId);
    try {
      const response = await fetch(`/api/admin/ambassadors/sync/${memberId}`, {
        method: "POST",
      });
      if (response.ok) {
        // Refresh the registration data
        await fetchRegistration();
      }
    } catch (error) {
      console.error("Failed to retry sync:", error);
    } finally {
      setRetryingMemberId(null);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="p-8 text-center text-gray-500">
        Registration not found
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/ambassadors/registrations"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Registrations
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{registration.orderNumber}</h1>
            <p className="text-gray-600">
              Created {new Date(registration.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Package Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Package Details</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-[#14B8A7]">{registration.package.name}</p>
                <p className="text-gray-600">{registration.package.description}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {registration.package.adults} adult{registration.package.adults !== 1 ? "s" : ""}
                  {registration.package.children > 0 &&
                    `, ${registration.package.children} children`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  ${(registration.totalAmount / 100).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">{registration.currency}</p>
              </div>
            </div>
          </div>

          {/* Members */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Members ({registration.members.length})
            </h2>
            <div className="space-y-4">
              {registration.members.map((member, index) => (
                <div
                  key={member.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="w-12 h-12 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] font-semibold">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={`${member.firstName} ${member.lastName}`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      member.firstName[0] + member.lastName[0]
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">
                        {member.firstName} {member.lastName}
                      </p>
                      {member.isVerified && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                    {member.peaceAmbassadorNumber && (
                      <p className="text-sm font-mono text-[#14B8A7] mt-1">
                        PA# {member.peaceAmbassadorNumber}
                      </p>
                    )}
                    <div className="mt-1 space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {member.email}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(member.dateOfBirth).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {member.country}
                      </div>
                    </div>
                    {member.portalSyncError && (
                      <p className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                        {member.portalSyncError}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        member.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {member.status}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getPortalSyncColor(
                        member.portalSyncStatus
                      )}`}
                      title={member.portalSyncError || undefined}
                    >
                      {getPortalSyncIcon(member.portalSyncStatus)}
                      {member.portalSyncStatus || "PENDING"}
                    </span>
                    {member.portalSyncStatus === "FAILED" && (
                      <button
                        onClick={() => handleRetrySync(member.id)}
                        disabled={retryingMemberId === member.id}
                        className="mt-1 px-2 py-1 text-xs bg-[#14B8A7] text-white rounded hover:bg-[#0D9485] disabled:opacity-50 flex items-center gap-1"
                      >
                        {retryingMemberId === member.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Syncing...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3 h-3" />
                            Retry Sync
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Payment Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Status</span>
                <span
                  className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(
                    registration.paymentStatus
                  )}`}
                >
                  {registration.paymentStatus}
                </span>
              </div>
              {registration.paymentMethod && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Method</span>
                  <span className="font-medium text-gray-900">
                    {registration.paymentMethod}
                  </span>
                </div>
              )}
              {registration.paidAt && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Paid</span>
                  <span className="font-medium text-gray-900">
                    {new Date(registration.paidAt).toLocaleString()}
                  </span>
                </div>
              )}
              {registration.stripePaymentId && (
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Stripe Payment ID</p>
                  <p className="text-sm font-mono text-gray-700 break-all">
                    {registration.stripePaymentId}
                  </p>
                </div>
              )}
              {registration.paypalOrderId && (
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">PayPal Order ID</p>
                  <p className="text-sm font-mono text-gray-700 break-all">
                    {registration.paypalOrderId}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Pay It Forward */}
          {registration.payItForwardQty > 0 && (
            <div className="bg-pink-50 rounded-xl border border-pink-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-pink-500" />
                <h2 className="text-lg font-semibold text-gray-900">Pay It Forward</h2>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Spots Purchased</span>
                  <span className="font-bold text-pink-600">{registration.payItForwardQty}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Amount</span>
                  <span className="font-medium text-gray-900">
                    ${(registration.payItForwardAmt / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Package ({registration.package.name})</span>
                <span className="text-gray-900">
                  ${((registration.totalAmount - registration.payItForwardAmt) / 100).toFixed(2)}
                </span>
              </div>
              {registration.payItForwardQty > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Pay It Forward (x{registration.payItForwardQty})
                  </span>
                  <span className="text-gray-900">
                    ${(registration.payItForwardAmt / 100).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-100 flex justify-between font-bold">
                <span>Total</span>
                <span>${(registration.totalAmount / 100).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
