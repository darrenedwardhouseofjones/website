import { ReactNode } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Minimal Admin Top Bar */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-4 lg:px-6">
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-[#14B8A7] transition-colors text-sm font-medium"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Main Site
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">Admin Dashboard</h1>
        <div className="w-32" /> {/* Spacer for centering */}
      </header>

      <div className="flex-1 flex pt-14">
        <AdminSidebar />
        <main className="flex-1 p-6 md:p-8 ml-0 lg:ml-64 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
