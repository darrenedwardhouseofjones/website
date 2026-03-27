import type { ReactNode } from "react";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
