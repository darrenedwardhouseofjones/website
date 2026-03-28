"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Save, Loader2, AlertCircle, FileText, Shield,
} from "lucide-react";

export default function ContentPagesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [terms, setTerms] = useState("");
  const [privacy, setPrivacy] = useState("");
  const [termsVersion, setTermsVersion] = useState("");
  const [privacyVersion, setPrivacyVersion] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [activeTab, setActiveTab] = useState<"terms" | "privacy">("terms");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) fetchContent();
  }, [session]);

  const fetchContent = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/content-pages");
      if (response.ok) {
        const data = await response.json();
        setTerms(data.terms || "");
        setPrivacy(data.privacy || "");
        setTermsVersion(data.termsVersion || "");
        setPrivacyVersion(data.privacyVersion || "");
      }
    } catch { console.error("Failed to fetch content"); }
    finally { setIsLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      const response = await fetch("/api/admin/content-pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          terms: activeTab === "terms" ? terms : undefined,
          privacy: activeTab === "privacy" ? privacy : undefined,
        }),
      });
      if (response.ok) {
        setSaveStatus("success");
        fetchContent();
      } else {
        setSaveStatus("error");
      }
    } catch { setSaveStatus("error"); }
    finally { setSaving(false); }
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
      <div className="mb-8">
        <Link href="/admin/settings" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Settings
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Content Pages</h1>
        <p className="text-gray-600">Edit Terms & Conditions and Privacy Policy content</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => { setActiveTab("terms"); setSaveStatus("idle"); }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "terms" ? "bg-[#14B8A7] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}>
          <FileText className="w-4 h-4 inline mr-2" />Terms & Conditions
        </button>
        <button onClick={() => { setActiveTab("privacy"); setSaveStatus("idle"); }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "privacy" ? "bg-[#14B8A7] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}>
          <Shield className="w-4 h-4 inline mr-2" />Privacy Policy
        </button>
      </div>

      {/* Editor */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {saveStatus === "success" && (
          <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Content saved successfully
          </div>
        )}
        {saveStatus === "error" && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Failed to save content
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            {activeTab === "terms" ? "Terms & Conditions" : "Privacy Policy"} (HTML)
          </label>
          {(activeTab === "terms" ? termsVersion : privacyVersion) && (
            <span className="text-xs text-gray-500">
              Current version: {activeTab === "terms" ? termsVersion : privacyVersion}
            </span>
          )}
        </div>

        <textarea
          value={activeTab === "terms" ? terms : privacy}
          onChange={(e) => activeTab === "terms" ? setTerms(e.target.value) : setPrivacy(e.target.value)}
          rows={20}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7] font-mono text-sm"
          placeholder={`Enter ${activeTab === "terms" ? "Terms & Conditions" : "Privacy Policy"} HTML content...`}
        />

        <p className="text-xs text-gray-500 mt-2">
          Leave empty to use the default static content. HTML is sanitized with DOMPurify before rendering.
        </p>

        <div className="flex gap-3 mt-6">
          <button onClick={handleSave} disabled={saving}
            className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50 flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save {activeTab === "terms" ? "Terms" : "Privacy Policy"}
          </button>
          <a
            href={activeTab === "terms" ? "/terms" : "/privacy"}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            Preview
          </a>
        </div>
      </div>
    </div>
  );
}
