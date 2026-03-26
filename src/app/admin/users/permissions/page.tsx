"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheckIcon,
  PlusIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";

interface Permission {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  module: string | null;
  createdAt: string;
  _count?: {
    roles: number;
    users: number;
  };
}

export default function AdminPermissionsPage() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/users/permissions");
      if (response.ok) {
        const data = await response.json();
        setPermissions(data.permissions);
      }
    } catch (error) {
      console.error("Failed to fetch permissions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Group permissions by module
  const groupedPermissions = permissions.reduce<Record<string, Permission[]>>(
    (acc, permission) => {
      const module = permission.module || "General";
      if (!acc[module]) acc[module] = [];
      acc[module].push(permission);
      return acc;
    },
    {}
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permissions</h1>
          <p className="text-gray-500">Manage system permissions and access controls</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] transition-colors">
          <PlusIcon className="w-4 h-4" />
          Add Permission
        </button>
      </div>

      {/* Permissions by Module */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-4">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>
      ) : Object.keys(groupedPermissions).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedPermissions).map(([module, perms]) => (
            <div key={module}>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">{module}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {perms.map((permission) => (
                  <motion.div
                    key={permission.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#14B8A7]/10 rounded-lg">
                          <ShieldCheckIcon className="w-5 h-5 text-[#14B8A7]" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {permission.name}
                          </h3>
                          <p className="text-xs text-gray-500">{permission.slug}</p>
                        </div>
                      </div>
                      <button
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Edit"
                      >
                        <PencilIcon className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>

                    {permission.description && (
                      <p className="mt-3 text-sm text-gray-600">
                        {permission.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                      <span>{permission._count?.roles || 0} roles</span>
                      <span>{permission._count?.users || 0} users</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-500">
          No permissions found
        </div>
      )}
    </div>
  );
}
