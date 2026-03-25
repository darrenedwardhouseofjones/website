"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeftIcon, GlobeAltIcon, CurrencyDollarIcon, CalendarIcon } from "@heroicons/react/24/outline";

const categories = [
  { value: "FOOD_AID", label: "Food Aid" },
  { value: "MEDICAL", label: "Medical" },
  { value: "EDUCATION", label: "Education" },
  { value: "SHELTER", label: "Shelter" },
  { value: "CLEAN_WATER", label: "Clean Water" },
  { value: "SOLAR_ENERGY", label: "Solar Energy" },
  { value: "HUMANITARIAN", label: "Humanitarian" },
  { value: "DEVELOPMENT", label: "Development" },
  { value: "DISASTER_RELIEF", label: "Disaster Relief" },
  { value: "INFRASTRUCTURE", label: "Infrastructure" },
];

const statuses = [
  { value: "PLANNING", label: "Planning" },
  { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"basic" | "location" | "impact" | "display">("basic");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    summary: "",
    description: "",
    coverImage: "",
    category: "HUMANITARIAN",
    status: "ACTIVE",
    tags: [] as string[],
    tagInput: "",
    country: "",
    countryCode: "",
    region: "",
    city: "",
    latitude: "",
    longitude: "",
    organization: "",
    organizationType: "",
    websiteUrl: "",
    donateUrl: "",
    goalAmount: "",
    raisedAmount: "",
    currency: "USD",
    donorCount: 0,
    beneficiaryCount: 0,
    volunteerCount: 0,
    volunteerNeeded: 0,
    staffCount: 0,
    startDate: "",
    endDate: "",
    featured: false,
    sortOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        const p = data.project;
        setFormData({
          title: p.title || "",
          slug: p.slug || "",
          summary: p.summary || "",
          description: p.description || "",
          coverImage: p.coverImage || "",
          category: p.category || "HUMANITARIAN",
          status: p.status || "ACTIVE",
          tags: p.tags || [],
          tagInput: "",
          country: p.country || "",
          countryCode: p.countryCode || "",
          region: p.region || "",
          city: p.city || "",
          latitude: p.latitude?.toString() || "",
          longitude: p.longitude?.toString() || "",
          organization: p.organization || "",
          organizationType: p.organizationType || "",
          websiteUrl: p.websiteUrl || "",
          donateUrl: p.donateUrl || "",
          goalAmount: p.goalAmountDisplay || "",
          raisedAmount: p.raisedAmountDisplay || "",
          currency: p.currency || "USD",
          donorCount: p.donorCount || 0,
          beneficiaryCount: p.beneficiaryCount || 0,
          volunteerCount: p.volunteerCount || 0,
          volunteerNeeded: p.volunteerNeeded || 0,
          staffCount: p.staffCount || 0,
          startDate: p.startDate?.split("T")[0] || "",
          endDate: p.endDate?.split("T")[0] || "",
          featured: p.featured || false,
          sortOrder: p.sortOrder || 0,
          isActive: p.isActive ?? true,
        });
      }
    } catch (error) {
      console.error("Failed to fetch project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    }));
  };

  const handleAddTag = () => {
    if (formData.tagInput.trim() && !formData.tags.includes(formData.tagInput.trim())) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, prev.tagInput.trim()], tagInput: "" }));
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push("/admin/content/projects");
      } else {
        const error = await response.json();
        alert(error.error || "Failed to update project");
      }
    } catch (error) {
      console.error("Failed to update project:", error);
      alert("Failed to update project");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { id: "basic" as const, label: "Basic Info", icon: GlobeAltIcon },
    { id: "location" as const, label: "Location", icon: GlobeAltIcon },
    { id: "impact" as const, label: "Impact & Funding", icon: CurrencyDollarIcon },
    { id: "display" as const, label: "Display", icon: CalendarIcon },
  ];

  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">Loading project...</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/content/projects" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Project</h1>
          <p className="text-gray-600">{formData.title}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id ? "text-[#14B8A7] border-[#14B8A7]" : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {activeTab === "basic" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Project Details</h3>
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input type="text" value={formData.title} onChange={(e) => handleTitleChange(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
                  <input type="text" value={formData.slug} onChange={(e) => setFormData((p) => ({ ...p, slug: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent font-mono text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Summary *</label>
                  <textarea value={formData.summary} onChange={(e) => setFormData((p) => ({ ...p, summary: e.target.value }))} rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Description *</label>
                  <textarea value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} rows={6} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
                  <input type="url" value={formData.coverImage} onChange={(e) => setFormData((p) => ({ ...p, coverImage: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" placeholder="https://..." />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Category & Status</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select value={formData.category} onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent">
                    {categories.map((cat) => (<option key={cat.value} value={cat.value}>{cat.label}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
                  <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent">
                    {statuses.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={formData.tagInput} onChange={(e) => setFormData((p) => ({ ...p, tagInput: e.target.value }))} onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" placeholder="Add a tag..." />
                  <button type="button" onClick={handleAddTag} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-[#14B8A7]/10 text-[#14B8A7] rounded-full text-sm flex items-center gap-1">
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Organization</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization Name</label>
                  <input type="text" value={formData.organization} onChange={(e) => setFormData((p) => ({ ...p, organization: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization Type</label>
                  <select value={formData.organizationType} onChange={(e) => setFormData((p) => ({ ...p, organizationType: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent">
                    <option value="">Select type...</option>
                    <option value="NGO">NGO</option>
                    <option value="NON_PROFIT">Non-Profit</option>
                    <option value="GOVERNMENT">Government</option>
                    <option value="UN_AGENCY">UN Agency</option>
                    <option value="COMMUNITY">Community-Based</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
                  <input type="url" value={formData.websiteUrl} onChange={(e) => setFormData((p) => ({ ...p, websiteUrl: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Donate URL</label>
                  <input type="url" value={formData.donateUrl} onChange={(e) => setFormData((p) => ({ ...p, donateUrl: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "location" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Project Location</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                  <input type="text" value={formData.country} onChange={(e) => setFormData((p) => ({ ...p, country: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country Code</label>
                  <input type="text" value={formData.countryCode} onChange={(e) => setFormData((p) => ({ ...p, countryCode: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" maxLength={2} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Region/Province</label>
                  <input type="text" value={formData.region} onChange={(e) => setFormData((p) => ({ ...p, region: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input type="text" value={formData.city} onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                  <input type="number" step="any" value={formData.latitude} onChange={(e) => setFormData((p) => ({ ...p, latitude: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                  <input type="number" step="any" value={formData.longitude} onChange={(e) => setFormData((p) => ({ ...p, longitude: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "impact" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Funding</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Goal Amount (USD)</label>
                  <input type="number" value={formData.goalAmount} onChange={(e) => setFormData((p) => ({ ...p, goalAmount: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Raised Amount (USD)</label>
                  <input type="number" value={formData.raisedAmount} onChange={(e) => setFormData((p) => ({ ...p, raisedAmount: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select value={formData.currency} onChange={(e) => setFormData((p) => ({ ...p, currency: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent">
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="NZD">NZD</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Impact Metrics</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Donors</label>
                  <input type="number" value={formData.donorCount} onChange={(e) => setFormData((p) => ({ ...p, donorCount: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Beneficiaries</label>
                  <input type="number" value={formData.beneficiaryCount} onChange={(e) => setFormData((p) => ({ ...p, beneficiaryCount: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Staff Count</label>
                  <input type="number" value={formData.staffCount} onChange={(e) => setFormData((p) => ({ ...p, staffCount: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Volunteers</label>
                  <input type="number" value={formData.volunteerCount} onChange={(e) => setFormData((p) => ({ ...p, volunteerCount: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Volunteers Needed</label>
                  <input type="number" value={formData.volunteerNeeded} onChange={(e) => setFormData((p) => ({ ...p, volunteerNeeded: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Timeline</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData((p) => ({ ...p, startDate: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={formData.endDate} onChange={(e) => setFormData((p) => ({ ...p, endDate: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "display" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Display Options</h3>
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={formData.featured} onChange={(e) => setFormData((p) => ({ ...p, featured: e.target.checked }))} className="w-5 h-5 rounded border-gray-300 text-[#14B8A7] focus:ring-[#14B8A7]" />
                  <div>
                    <span className="font-medium text-gray-900">Featured</span>
                    <p className="text-sm text-gray-500">Show prominently on homepage</p>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))} className="w-5 h-5 rounded border-gray-300 text-[#14B8A7] focus:ring-[#14B8A7]" />
                  <div>
                    <span className="font-medium text-gray-900">Active</span>
                    <p className="text-sm text-gray-500">Visible on the website</p>
                  </div>
                </label>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                  <input type="number" value={formData.sortOrder} onChange={(e) => setFormData((p) => ({ ...p, sortOrder: parseInt(e.target.value) || 0 }))} className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
          <Link href="/admin/content/projects" className="px-6 py-2 text-gray-700 hover:text-gray-900">Cancel</Link>
          <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50">
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
