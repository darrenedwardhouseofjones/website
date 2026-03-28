"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Mail, Eye, Save, Loader2, AlertCircle,
} from "lucide-react";

interface Template {
  id: string;
  slug: string;
  name: string;
  subject: string;
  variables: string[];
  isActive: boolean;
  updatedAt: string;
}

interface TemplateDetail extends Template {
  bodyHtml: string;
}

export default function EmailTemplatesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [detail, setDetail] = useState<TemplateDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) fetchTemplates();
  }, [session]);

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/email-templates");
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch { console.error("Failed to fetch templates"); }
    finally { setIsLoading(false); }
  };

  const selectTemplate = async (slug: string) => {
    setSelectedSlug(slug);
    setPreviewHtml(null);
    try {
      const response = await fetch(`/api/admin/email-templates/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setDetail(data);
      }
    } catch { console.error("Failed to fetch template"); }
  };

  const handleSave = async () => {
    if (!detail) return;
    setSaving(true);
    setSaveStatus("idle");
    try {
      const response = await fetch(`/api/admin/email-templates/${detail.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: detail.subject, bodyHtml: detail.bodyHtml }),
      });
      if (response.ok) {
        setSaveStatus("success");
        fetchTemplates();
      } else {
        setSaveStatus("error");
      }
    } catch { setSaveStatus("error"); }
    finally { setSaving(false); }
  };

  const handlePreview = async () => {
    if (!detail) return;
    try {
      const response = await fetch(`/api/admin/email-templates/${detail.slug}/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (response.ok) {
        const data = await response.json();
        setPreviewHtml(data.bodyHtml);
      }
    } catch { console.error("Failed to preview"); }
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
        <h1 className="text-2xl font-bold text-gray-900">Email Templates</h1>
        <p className="text-gray-600">Customize email templates sent to users</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Template List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Templates</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {templates.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  No templates found. Run the seeder to create defaults.
                </div>
              ) : (
                templates.map((t) => (
                  <button key={t.id} onClick={() => selectTemplate(t.slug)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                      selectedSlug === t.slug ? "bg-[#14B8A7]/5 border-l-2 border-[#14B8A7]" : ""
                    }`}>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.slug}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Editor */}
        <div className="lg:col-span-3">
          {!detail ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a template</h3>
              <p className="text-gray-600">Choose a template from the list to edit</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Template Info */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{detail.name}</h3>
                    <p className="text-sm text-gray-500">/{detail.slug}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {detail.variables.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {detail.variables.map((v) => (
                          <span key={v} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded font-mono">
                            {`{{${v}}}`}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {saveStatus === "success" && (
                  <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Template saved successfully
                  </div>
                )}
                {saveStatus === "error" && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Failed to save template
                  </div>
                )}

                {/* Subject */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input type="text" value={detail.subject}
                    onChange={(e) => setDetail({ ...detail, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]" />
                </div>

                {/* Body HTML */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Body HTML</label>
                  <textarea value={detail.bodyHtml}
                    onChange={(e) => setDetail({ ...detail, bodyHtml: e.target.value })}
                    rows={16}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7] font-mono text-sm" />
                </div>

                <div className="flex gap-3">
                  <button onClick={handlePreview} className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                    <Eye className="w-4 h-4" /> Preview
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50 flex items-center gap-2">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save
                  </button>
                </div>
              </div>

              {/* Preview */}
              {previewHtml && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Preview</h3>
                  </div>
                  <div className="p-4">
                    <iframe srcDoc={previewHtml} className="w-full h-96 border border-gray-200 rounded-lg" title="Email Preview" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
