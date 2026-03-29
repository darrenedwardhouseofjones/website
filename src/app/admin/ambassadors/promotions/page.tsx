"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Search, Plus, Tag, Copy, Trash2, Pause, Play,
  Users, Calendar, Loader2, X,
} from "lucide-react";

interface PromoCode {
  id: string;
  code: string;
  name: string;
  discountType: string;
  discountValue: number;
  maxUses: number | null;
  currentUses: number;
  isActive: boolean;
  expiresAt: string | null;
  lockedEmail: string | null;
  sourceType: string;
  packageId: string | null;
  createdAt: string;
  redemptions: Array<{ id: string; discountApplied: number; createdAt: string }>;
}

interface PackageInfo { id: string; name: string; }

export default function PromotionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [packages, setPackages] = useState<PackageInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "", name: "", discountType: "PERCENTAGE", discountValue: 100,
    maxUses: "", expiresAt: "", packageId: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) { fetchCodes(); fetchPackages(); }
  }, [session]);

  const fetchCodes = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/promo-codes");
      if (response.ok) {
        const data = await response.json();
        setCodes(data.codes);
      }
    } catch { console.error("Failed to fetch codes"); }
    finally { setIsLoading(false); }
  };

  const fetchPackages = async () => {
    try {
      const response = await fetch("/api/ambassador/packages");
      if (response.ok) {
        const data = await response.json();
        setPackages(data.packages || []);
      }
    } catch { console.error("Failed to fetch packages"); }
  };

  const handleCreate = async () => {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/promo-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.toUpperCase(),
          name: form.name || form.code.toUpperCase(),
          discountType: form.discountType,
          discountValue: form.discountValue,
          maxUses: form.maxUses ? parseInt(form.maxUses) : undefined,
          expiresAt: form.expiresAt || undefined,
          packageId: form.packageId || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create");
      setShowCreateModal(false);
      setForm({ code: "", name: "", discountType: "PERCENTAGE", discountValue: 100, maxUses: "", expiresAt: "", packageId: "" });
      fetchCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
    } finally { setCreating(false); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/promo-codes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (response.ok) fetchCodes();
    } catch { console.error("Failed to toggle"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this promo code? This cannot be undone.")) return;
    try {
      const response = await fetch(`/api/admin/promo-codes/${id}`, { method: "DELETE" });
      if (response.ok) fetchCodes();
      else {
        const data = await response.json();
        alert(data.error || "Failed to delete");
      }
    } catch { console.error("Failed to delete"); }
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Only show promotional codes here - hardship codes are managed in Hardship Grants page
  const promoCodes = codes.filter((c) => c.sourceType !== "HARDSHIP");

  const filtered = promoCodes.filter((c) => {
    if (filter === "active" && !c.isActive) return false;
    if (filter === "inactive" && c.isActive) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
    }
    return true;
  });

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
          <h1 className="text-2xl font-bold text-gray-900">Promotions</h1>
          <p className="text-gray-600">Create and manage promo codes for discounts</p>
        </div>
        <button onClick={() => setShowCreateModal(true)}
          className="bg-[#14B8A7] text-white px-4 py-2 rounded-lg hover:bg-[#0D9485] transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Code
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Codes", value: promoCodes.length, color: "bg-gray-500" },
          { label: "Active", value: promoCodes.filter((c) => c.isActive).length, color: "bg-green-500" },
          { label: "Redeemed", value: promoCodes.filter((c) => c.maxUses && c.currentUses >= c.maxUses).length, color: "bg-orange-500" },
          { label: "Total Redemptions", value: promoCodes.reduce((s, c) => s + c.currentUses, 0), color: "bg-blue-500" },
        ].map((stat) => (
          <div key={stat.label} className="p-4 rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${stat.color}`} />
              <span className="text-sm text-gray-600">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Search by code, name, or email..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]" />
            </div>
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]">
            <option value="all">All Codes</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No promo codes found</h3>
            <p className="text-gray-600">Create your first promo code to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Code</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Discount</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Usage</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Expires</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{c.code}</code>
                        <button onClick={() => copyCode(c.code, c.id)} className="p-1 hover:bg-gray-200 rounded">
                          <Copy className={`w-3.5 h-3.5 ${copiedId === c.id ? "text-green-500" : "text-gray-400"}`} />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{c.name}</td>
                    <td className="px-6 py-4 text-sm">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}%`
                        : `$${(c.discountValue / 100).toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        {c.currentUses}{c.maxUses ? `/${c.maxUses}` : ""}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        c.sourceType === "HARDSHIP" ? "bg-teal-100 text-teal-700" : "bg-purple-100 text-purple-700"
                      }`}>
                        {c.sourceType === "HARDSHIP" ? "Hardship" : "Promo"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        {c.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleToggle(c.id, c.isActive)} title={c.isActive ? "Pause" : "Activate"}
                          className="p-1.5 hover:bg-gray-100 rounded-lg">
                          {c.isActive ? <Pause className="w-4 h-4 text-gray-500" /> : <Play className="w-4 h-4 text-green-500" />}
                        </button>
                        <button onClick={() => handleDelete(c.id)} title="Delete"
                          className="p-1.5 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Create Promo Code</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                  <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. SUMMER2026" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] uppercase" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Display name" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
                  <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]">
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount Value *</label>
                  <input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: parseInt(e.target.value) || 0 })}
                    min={1} max={form.discountType === "PERCENTAGE" ? 100 : 99999}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Uses</label>
                  <input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                    placeholder="Unlimited" min={1} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expires</label>
                  <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Package Restriction</label>
                <select value={form.packageId} onChange={(e) => setForm({ ...form, packageId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7]">
                  <option value="">All packages</option>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleCreate} disabled={creating || !form.code || form.discountValue < 1}
                className="flex-1 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50 flex items-center justify-center gap-2">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tag className="w-4 h-4" />}
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
