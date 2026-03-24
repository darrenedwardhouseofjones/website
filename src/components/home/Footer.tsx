import Link from "next/link";
import Image from "next/image";
import { Facebook, Twitter, Linkedin, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1F2937] text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Logo/Brand */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="New World Alliances"
              width={180}
              height={40}
              className="object-contain"
            />
            <span className="text-sm text-gray-300 ml-2">Building a better world</span>
          </Link>

          {/* Social Links */}
          <div className="flex justify-center gap-4">
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Youtube className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-wrap justify-center gap-6 mb-8">
          <Link href="/about" className="text-gray-300 hover:text-[#14B8A7]">About</Link>
          <Link href="/resources" className="text-gray-300 hover:text-[#14B8A7]">Resources</Link>
          <Link href="/projects" className="text-gray-300 hover:text-[#14B8A7]">Projects</Link>
          <Link href="/blog" className="text-gray-300 hover:text-[#14B8A7]">Blog</Link>
          <Link href="/contact" className="text-gray-300 hover:text-[#14B8A7]">Contact</Link>
        </nav>

        {/* Newsletter */}
        <div className="max-w-md mx-auto mb-8">
          <h3 className="text-lg font-semibold mb-4 text-center">Stay Connected</h3>
          <p className="text-gray-400 mb-4 text-center">Get updates on our latest initiatives and resources.</p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent text-white"
            />
            <button className="bg-[#14B8A7] text-white px-6 py-2 rounded-md hover:bg-[#0D9485] transition-colors font-medium">
              Subscribe
            </button>
          </div>
        </div>

        {/* Bottom Links */}
        <div className="flex flex-wrap justify-center gap-6 text-sm mb-6">
          <Link href="/about" className="text-gray-400 hover:text-white">About</Link>
          <Link href="/resources" className="text-gray-400 hover:text-white">Resources</Link>
          <Link href="/projects" className="text-gray-400 hover:text-white">Projects</Link>
          <Link href="/contact" className="text-gray-400 hover:text-white">Contact</Link>
          <Link href="/donate" className="text-gray-400 hover:text-white">Donate</Link>
          <a href="/privacy" className="text-gray-400 hover:text-white">Privacy</a>
          <a href="/terms" className="text-gray-400 hover:text-white">Terms</a>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 pt-6 text-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} New World Alliances. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Empowering communities through diplomacy, cooperation, and practical resources for global change.
          </p>
        </div>
      </div>
    </footer>
  );
}
