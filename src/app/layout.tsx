import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import { SiteSettingsProvider } from "@/hooks/useSiteSettings";
import { SessionProvider } from "@/components/auth/SessionProvider";

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "New World Alliances Foundation - Building a World of Unity & Sovereignty",
  description: "Empowering communities through diplomacy, cooperation, and practical resources for global change",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${inter.variable}`}>
        <SessionProvider>
          <SiteSettingsProvider>
            <Header />
            {children}
            <Footer />
          </SiteSettingsProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
