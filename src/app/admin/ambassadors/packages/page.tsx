"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Users,
  DollarSign,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

interface AmbassadorPackage {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  adults: number;
  children: number;
  maxChildren: number | null;
  minAge: number | null;
  maxAge: number | null;
  isActive: boolean;
  sortOrder: number;
  _count?: {
    registrations: number;
  };
}

export default function PackagesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [packages, setPackages] = useState<AmbassadorPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingPackage, setEditingPackage] = useState<AmbassadorPackage | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetchPackages();
    }
  }, [session]);

  const fetchPackages = async () => {
    try {
      const response = await fetch("/api/admin/ambassadors/packages");
      if (response.ok) {
        const data = await response.json();
        setPackages(data.packages);
      }
    } catch (error) {
      console.error("Failed to fetch packages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActive = async (pkg: AmbassadorPackage) => {
    try {
      const response = await fetch(`/api/admin/ambassadors/packages/${pkg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });

      if (response.ok) {
        setPackages((prev) =>
          prev.map((p) => (p.id === pkg.id ? { ...p, isActive: !p.isActive } : p))
        );
      }
    } catch (error) {
      console.error("Failed to toggle package:", error);
    }
  };

  const handleDelete = async (pkg: AmbassadorPackage) => {
    if (!confirm(`Are you sure you want to delete "${pkg.name}"?`)) return;

    try {
      const response = await fetch(`/api/admin/ambassadors/packages/${pkg.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPackages((prev) => prev.filter((p) => p.id !== pkg.id));
      }
    } catch (error) {
      console.error("Failed to delete package:", error);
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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Membership Packages</h1>
          <p className="text-gray-600">Manage Peace Ambassador packages and pricing</p>
        </div>
        <button
          onClick={() => {
            setEditingPackage(null);
            setShowForm(true);
          }}
          className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Package
        </button>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className={`bg-white rounded-xl shadow-sm border ${
              pkg.isActive ? "border-gray-100" : "border-gray-200 opacity-75"
            } overflow-hidden`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{pkg.name}</h3>
                  <p className="text-sm text-gray-500">{pkg.slug}</p>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    pkg.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {pkg.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{pkg.description}</p>

              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-3xl font-bold text-[#14B8A7]">
                  ${(pkg.price / 100).toFixed(2)}
                </span>
                <span className="text-gray-500">{pkg.currency}</span>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {pkg.adults} adult{pkg.adults !== 1 ? "s" : ""}
                </div>
                {pkg.children > 0 && (
                  <div>
                    {pkg.children}+ child{pkg.children !== 1 ? "ren" : ""}
                  </div>
                )}
              </div>

              {pkg._count && (
                <div className="text-sm text-gray-500 mb-4">
                  {pkg._count.registrations} registration{pkg._count.registrations !== 1 ? "s" : ""}
                </div>
              )}

              <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setEditingPackage(pkg);
                    setShowForm(true);
                  }}
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-1"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleToggleActive(pkg)}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50"
                  title={pkg.isActive ? "Deactivate" : "Activate"}
                >
                  {pkg.isActive ? (
                    <ToggleRight className="w-4 h-4 text-green-500" />
                  ) : (
                    <ToggleLeft className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => handleDelete(pkg)}
                  className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {packages.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No packages yet</h3>
          <p className="text-gray-600 mb-4">Create your first membership package</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485]"
          >
            Add Package
          </button>
        </div>
      )}

      {/* Form Modal - simplified for now */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingPackage ? "Edit Package" : "Add Package"}
            </h2>
            <p className="text-gray-600 mb-4">
              Package form would go here. For now, packages are managed via seed data.
            </p>
            <button
              onClick={() => setShowForm(false)}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
