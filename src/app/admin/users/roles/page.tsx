"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  KeyIcon,
  ShieldCheckIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

interface Role {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  createdAt: string;
  _count?: {
    users: number;
    permissions: number;
  };
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/users/roles");
      if (response.ok) {
        const data = await response.json();
        setRoles(data.roles);
      }
    } catch (error) {
      console.error("Failed to fetch roles:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
          <p className="text-gray-500">Manage user roles and access levels</p>
        </div>
        <Link
          href="/admin/users/roles/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Add Role
        </Link>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-4">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          ))
        ) : roles.length > 0 ? (
          roles.map((role) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#14B8A7]/10 rounded-lg">
                    <KeyIcon className="w-5 h-5 text-[#14B8A7]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{role.name}</h3>
                    <p className="text-xs text-gray-500">{role.slug}</p>
                  </div>
                </div>
                {role.isSystem && (
                  <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                    System
                  </span>
                )}
              </div>

              {role.description && (
                <p className="mt-3 text-sm text-gray-600">{role.description}</p>
              )}

              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <div className="flex gap-4">
                  <span>{role._count?.users || 0} users</span>
                  <span>{role._count?.permissions || 0} permissions</span>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/admin/users/roles/${role.id}`}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Edit"
                  >
                    <PencilIcon className="w-4 h-4 text-gray-400" />
                  </Link>
                  {!role.isSystem && (
                    <button
                      className="p-1 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <TrashIcon className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full bg-white rounded-xl shadow-sm p-12 text-center text-gray-500">
            No roles found
          </div>
        )}
      </div>
    </div>
  );
}
