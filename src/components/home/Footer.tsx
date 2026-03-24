import Link from "next/link";
import { motion } from "framer-motion";

export default function Footer() {
  return (
    <footer className="bg-[#1F2937] text-white">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-8">
        {/* Logo/Brand */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="New World Alliances"
              width={180}
              height={40}
              className="object-contain"
            />
            <span className="text-sm text-gray-300">Building a better world</span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-wrap justify-center gap-6 mb-4">
            <Link href="/about" className="text-gray-300 hover:text-[#14B8A7]">About</Link>
            <Link href="/resources" className="text-gray-300 hover:text-[#14B8A7]">Resources</Link>
            <Link href="/projects" className="text-gray-300 hover:text-[#14B8A7]">Projects</Link>
            <Link href="/blog" className="text-gray-300 hover:text-[#14B8A7]">Blog</Link>
            <Link href="/contact" className="text-gray-300 hover:text-[#14B8A7]">Contact</Link>
          </nav>

          {/* Newsletter */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Stay Connected</h3>
            <p className="text-gray-400 mb-2">Get updates on our latest initiatives and resources.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#14B8A7] focus:ring-opacity-50"
              />
              <button className="bg-[#14B8A7] text-white px-4 py-2 rounded-md hover:bg-[#0D9485] transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          {/* Bottom Links */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link href="/about" className="text-gray-300 hover:text-white">About</Link>
            <Link href="/resources" className="text-gray-300 hover:text-white">Resources</Link>
            <Link href="/projects" className="text-gray-300 hover:text-white">Projects</Link>
            <Link href="/contact" className="text-gray-300 hover:text-white">Contact</Link>
            <Link href="/donate" className="text-gray-300 hover:text-white">Donate</Link>
            <a href="/privacy" className="text-gray-300 hover:text-white">Privacy</Link>
            <a href="/terms" className="text-gray-300 hover:text-white">Terms</Link>
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mt-4">
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <LinkedIn className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-300 hover:text-[#14B8A7]">
              <YouTube className="w-5 h-5" />
            </a>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-700 pt-8 text-sm text-gray-400">
            &copy; {new Date().getFullYear()} New World Alliances. All rights reserved.
          </div>
        </footer>

        {/* Decorative Bottom Bar */}
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-300">
            Empowering communities through diplomacy, cooperation, and practical resources for global change.
          </p>
        </div>
      </footer>
    </footer>
  );
}
