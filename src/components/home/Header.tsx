"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Heart, Menu, X } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import ResourcesDropdown from "@/components/navigation/ResourcesDropdown";

import Image from "next/image";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const donateLink = { href: "/donate", label: "Donate" };

interface HeaderProps {
  siteName?: string;
  siteLogo?: string | null;
}

export default function Header({ siteName, siteLogo }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Get settings from context or use props
  const { settings } = useSiteSettings();

  // Use prop values if provided, otherwise fall back to settings
  const displayName = siteName || settings?.siteName || "New World Alliances";
  const displayLogo = siteLogo || settings?.siteLogo;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            {displayLogo ? (
              <Image
                src={displayLogo}
                alt={displayName}
                width={150}
                height={40}
                className={`h-10 md:h-12 ${isScrolled ? "text-[#14B8A7]" : "text-white"}`}
              />
            ) : (
              <span
                className={`text-xl md:text-2xl font-bold ${
                  isScrolled ? "text-[#14B8A7]" : "text-white"
                }`}
              >
                {displayName}
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`font-medium transition-colors ${
                  isScrolled
                    ? "text-gray-700 hover:text-[#14B8A7]"
                    : "text-white hover:text-white/70"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Resources Dropdown */}
            <ResourcesDropdown isScrolled={isScrolled} />

            {/* Login Button */}
            <Link
              href="/login"
              className={`font-medium px-4 py-2 rounded-lg border transition-colors ${
                isScrolled
                  ? "border-[#14B8A7] text-[#14B8A7] hover:bg-[#14B8A7] hover:text-white"
                  : "border-white text-white hover:bg-white hover:text-[#14B8A7]"
              }`}
            >
              Login
            </Link>

            {/* Donate Button */}
            <motion.a
              href={donateLink.href}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center bg-[#F97316] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#EA580C] transition-colors"
            >
              <Heart className="w-4 h-4 mr-2" />
              {donateLink.label}
            </motion.a>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 ${
              isScrolled ? "text-gray-700" : "text-white"
            }`}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-white rounded-lg shadow-lg mt-2 py-4"
          >
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-2 text-gray-700 hover:text-[#14B8A7] hover:bg-gray-50 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {/* Mobile Resources Link */}
              <Link
                href="/resources"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:text-[#14B8A7] hover:bg-gray-50 transition-colors"
              >
                Resources
              </Link>
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mx-4 mt-2 block text-center py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Login
              </Link>
              <a
                href={donateLink.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="mx-4 mt-2 inline-flex items-center justify-center bg-[#F97316] text-white px-5 py-2.5 rounded-lg font-semibold"
              >
                <Heart className="w-4 h-4 mr-2" />
                {donateLink.label}
              </a>
            </nav>
          </motion.div>
        )}
      </div>
    </header>
  );
}
