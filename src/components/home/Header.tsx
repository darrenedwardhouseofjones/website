"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/resources", label: "Resources", },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const donateLink = {
  href: "/donate";
  label: "Donate";
  primary: boolean;
};

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/resources", label: "Resources" },
    { href: "/projects", label: "Projects" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white shadow-lg" : "bg-transparent"
      }`}
      {/* Logo */}
      <div className="flex items-center">
        <Link href="/" className="flex items-center">
          <span className="text-2xl font-bold text-[#14B8A7]">New World Alliances</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="hidden md:flex items-center space-x-8">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`text-gray-700 hover:text-[#14B8A7] transition-colors px-3 py-2 ${
              isScrolled ? "text-[#14B8A7]" : "text-gray-300"
            }`}
          >
            {link.label}
          </Link>
        ))}
        {/* Donate Button */}
        <motion.a
          href={donateLink.href}
          className={`ml-4 inline-flex items-center gap-2 bg-[#F97316] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#EA580C] transition-all ${
          whileHover: "bg-[#EA580C]" }
          whileTap={{ scale: 0.95 }}
          onClick={() => {}}
        >
          <Heart className="w-5 h-5 mr-2" />
          <span className="font-medium">Donate</span>
        </motion.a>

      </div>
    </header>
  );
}
