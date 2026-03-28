"use client";

import { useState, useRef } from "react";
import { Camera, Trash2, User } from "lucide-react";
import { COUNTRIES } from "@/lib/constants/countries";

interface MemberFormData {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  country: string;
  phone?: string;
  photoPath: string | null;
  photoPreview: string | null;
}

interface MemberFormProps {
  index: number;
  memberType: "adult" | "child";
  data: MemberFormData;
  onChange: (data: MemberFormData) => void;
  onRemove?: () => void;
  canRemove: boolean;
  minAge?: number | null;
  maxAge?: number | null;
  lockedFields?: Partial<Record<keyof MemberFormData, boolean>>;
}

export function MemberForm({
  index,
  memberType,
  data,
  onChange,
  onRemove,
  canRemove,
  minAge,
  maxAge,
  lockedFields,
}: MemberFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: keyof MemberFormData, value: string) => {
    onChange({ ...data, [field]: value });
    // Clear error when field is modified
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setErrors({ ...errors, photo: "Please upload an image file" });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, photo: "Image must be less than 5MB" });
      return;
    }

    setUploading(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        onChange({
          ...data,
          photoPreview: event.target?.result as string,
          photoPath: file.name, // Will be updated after upload
        });
      };
      reader.readAsDataURL(file);

      // Upload to server
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "ambassador-photo");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        onChange({
          ...data,
          photoPath: result.path,
          photoPreview: result.url || data.photoPreview,
        });
        setErrors({ ...errors, photo: "" });
      }
    } catch {
      setErrors({ ...errors, photo: "Failed to upload photo" });
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    onChange({
      ...data,
      photoPath: null,
      photoPreview: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const calculateAge = (dob: string): number | null => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const validateAge = (dob: string): string | null => {
    const age = calculateAge(dob);
    if (age === null) return null;

    if (minAge !== null && minAge !== undefined && age < minAge) {
      return `Must be at least ${minAge} years old`;
    }
    if (maxAge !== null && maxAge !== undefined && age > maxAge) {
      return `Must be ${maxAge} years or younger`;
    }
    return null;
  };

  const ageError = data.dateOfBirth ? validateAge(data.dateOfBirth) : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <User className="w-5 h-5 text-[#14B8A7]" />
          {memberType === "adult" ? "Adult" : "Child"} {index + 1}
        </h3>
        {canRemove && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            Remove
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* First Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.firstName}
            onChange={(e) => handleChange("firstName", e.target.value)}
            disabled={lockedFields?.firstName}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500 ${
              errors.firstName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter first name"
            required
          />
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
            disabled={lockedFields?.lastName}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500 ${
              errors.lastName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter last name"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={data.email}
            onChange={(e) => handleChange("email", e.target.value)}
            disabled={lockedFields?.email}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500 ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter email address"
            required
          />
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={data.dateOfBirth}
            onChange={(e) => handleChange("dateOfBirth", e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent ${
              errors.dateOfBirth || ageError ? "border-red-500" : "border-gray-300"
            }`}
            required
          />
          {ageError && (
            <p className="text-red-500 text-xs mt-1">{ageError}</p>
          )}
          {minAge != null && maxAge != null && (
            <p className="text-gray-500 text-xs mt-1">
              Age requirement: {minAge}-{maxAge} years
            </p>
          )}
          {minAge != null && maxAge == null && (
            <p className="text-gray-500 text-xs mt-1">
              Must be {minAge}+ years old
            </p>
          )}
        </div>

        {/* Country */}
        <div className="md:col-span-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Country <span className="text-red-500">*</span>
          </label>
          <select
            value={data.country}
            onChange={(e) => handleChange("country", e.target.value)}
            disabled={lockedFields?.country}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500 ${
              errors.country ? "border-red-500" : "border-gray-300"
            }`}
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

        {/* Phone */}
        <div className="md:col-span-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone <span className="text-gray-400">(optional)</span>
          </label>
          <input
            type="tel"
            value={data.phone || ""}
            onChange={(e) => handleChange("phone", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
            placeholder="+1 (555) 123-4567"
          />
        </div>

        {/* Photo Upload */}
        <div className="md:col-span-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Photo <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Clear photo showing face and shoulders
          </p>

          {data.photoPreview ? (
            <div className="relative">
              <img
                src={data.photoPreview}
                alt="Preview"
                className="w-24 h-24 object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <Trash2 className="w-4 h-4" />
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
                <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-[#14B8A7] rounded-full" />
              ) : (
                <>
                  <Camera className="w-6 h-6 text-gray-400" />
                  <span className="text-xs text-gray-500 mt-1">Upload</span>
                </>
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

          {errors.photo && (
            <p className="text-red-500 text-xs mt-1">{errors.photo}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export type { MemberFormData };
