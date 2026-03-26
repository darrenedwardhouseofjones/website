"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Camera, Loader2, AlertCircle, CheckCircle, Heart } from "lucide-react";
import { COUNTRIES } from "@/lib/constants/countries";

interface Pool {
  available: number;
  reserved: number;
  total: number;
  byPackage: Record<string, number>;
}

interface AmbassadorPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  currency: string;
  adults: number;
  children: number;
  maxChildren: number | null;
  minAge: number | null;
  maxAge: number | null;
  color: string | null;
  sortOrder: number;
}

interface HardshipPageClientProps {
  pool: Pool;
  packages: AmbassadorPackage[];
}

export default function HardshipPageClient({ pool, packages }: HardshipPageClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    dateOfBirth: "",
    country: "",
    requestedPackageId: "",
    reason: "",
    photoPath: null as string | null,
    photoPreview: null as string | null,
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [applicationNumber, setApplicationNumber] = useState<string | null>(null);

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (error) setError(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    setUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({
          ...formData,
          photoPreview: event.target?.result as string,
          photoPath: file.name,
        });
      };
      reader.readAsDataURL(file);

      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("type", "ambassador-photo");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (response.ok) {
        const result = await response.json();
        setFormData({
          ...formData,
          photoPath: result.path,
          photoPreview: result.url || formData.photoPreview,
        });
      }
    } catch {
      setError("Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.dateOfBirth || !formData.country || !formData.requestedPackageId || !formData.reason) {
      setError("Please fill in all required fields");
      return;
    }

    if (!formData.photoPath) {
      setError("Please upload a photo");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    // Validate reason length
    if (formData.reason.length < 50) {
      setError("Please provide a more detailed explanation (at least 50 characters)");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/ambassador/hardship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          dateOfBirth: formData.dateOfBirth,
          country: formData.country,
          requestedPackageId: formData.requestedPackageId,
          reason: formData.reason,
          photoPath: formData.photoPath,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      setApplicationNumber(data.applicationNumber);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="mb-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Application Submitted
            </h1>

            <p className="text-gray-600 mb-6">
              Your hardship application has been received and is being reviewed.
              We'll contact you at <span className="font-medium">{formData.email}</span> with
              an update within 5-7 business days.
            </p>

            {applicationNumber && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                <p className="text-sm text-gray-500 mb-1">Your Application Number</p>
                <p className="text-2xl font-bold text-[#14B8A7]">{applicationNumber}</p>
              </div>
            )}

            <p className="text-sm text-gray-500 mb-8">
              Please save this application number for your records.
            </p>

            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#14B8A7] text-white rounded-xl font-semibold hover:bg-[#0D9485] transition-colors"
            >
              Return Home
            </button>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-pink-500 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Heart className="w-12 h-12 mx-auto mb-4" />
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Hardship Application
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              We believe everyone should have the opportunity to become a Peace Ambassador,
              regardless of financial circumstances.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Pool Status */}
      {pool.available > 0 && (
        <div className="bg-green-50 border-b border-green-200 py-4">
          <div className="container mx-auto px-4 text-center">
            <p className="text-green-800">
              <span className="font-bold">{pool.available}</span> sponsored spot{pool.available !== 1 ? "s" : ""} currently available
            </p>
          </div>
        </div>
      )}

      {pool.available === 0 && (
        <div className="bg-yellow-50 border-b border-yellow-200 py-4">
          <div className="container mx-auto px-4 text-center">
            <p className="text-yellow-800">
              No sponsored spots are currently available. You can still apply and will be waitlisted.
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Personal Information
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => handleChange("country", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    required
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Photo <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Clear photo showing face and shoulders
                  </p>

                  {formData.photoPreview ? (
                    <div className="relative inline-block">
                      <img
                        src={formData.photoPreview}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, photoPath: null, photoPreview: null })}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-[#14B8A7] hover:bg-[#14B8A7]/5 transition-colors"
                    >
                      {uploading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                      ) : (
                        <Camera className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Requested Package */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Requested Package
              </h2>

              <p className="text-sm text-gray-600 mb-4">
                Select which membership package you need. We'll try to match you with a sponsored spot of the same type.
              </p>

              <div className="grid md:grid-cols-2 gap-3">
                {packages.map((pkg) => {
                  const available = pool.byPackage[pkg.id] || 0;
                  const isSelected = formData.requestedPackageId === pkg.id;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handleChange("requestedPackageId", pkg.id)}
                      className={`p-4 rounded-lg border-2 text-left transition-colors ${
                        isSelected
                          ? "border-pink-500 bg-pink-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-semibold text-gray-900">{pkg.name}</p>
                        {available > 0 && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            {available} available
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {pkg.adults} Adult{pkg.adults !== 1 ? "s" : ""}
                        {pkg.children > 0 && `, ${pkg.children}+ Children`}
                      </p>
                    </button>
                  );
                })}
              </div>

              {formData.requestedPackageId && (
                <p className="text-xs text-gray-500 mt-3">
                  Note: Package availability is based on sponsored spots in our Pay It Forward pool.
                </p>
              )}
            </div>

            {/* Hardship Explanation */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Hardship Explanation
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Please explain your situation <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Tell us about your circumstances and why you need assistance with the
                  registration fee. Minimum 50 characters.
                </p>
                <textarea
                  value={formData.reason}
                  onChange={(e) => handleChange("reason", e.target.value)}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent resize-none"
                  placeholder="I am applying for hardship assistance because..."
                  required
                />
                <p className="text-xs text-gray-400 mt-1">
                  {formData.reason.length} characters
                </p>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:bg-pink-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Heart className="w-5 h-5" />
                  Submit Application
                </>
              )}
            </button>

            {/* Back Link */}
            <p className="text-center text-sm text-gray-500">
              Changed your mind?{" "}
              <button
                type="button"
                onClick={() => router.push("/join")}
                className="text-[#14B8A7] hover:underline"
              >
                Return to registration
              </button>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
