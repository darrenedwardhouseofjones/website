import { ReactNode } from "react";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <div className="flex-1 flex pt-16 md:pt-20">
        <AdminSidebar />
        <main className="flex-1 p-6 md:p-8 ml-0 lg:ml-64 overflow-auto">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
