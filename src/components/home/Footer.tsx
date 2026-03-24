import Link from "next/link";
import { Facebook, Twitter, Linkedin, Youtube, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1F2937] text-white">
      <div className="container mx-auto px-4 py-12">
        {/* Top Row - Brand and Social */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 pb-8 border-b border-gray-700">
          <Link href="/" className="mb-4 md:mb-0">
            <span className="text-2xl font-bold text-white">New World Alliances</span>
          </Link>
          <div className="flex gap-4">
            <a href="#" className="text-gray-400 hover:text-[#14B8A7] transition-colors">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-400 hover:text-[#14B8A7] transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-400 hover:text-[#14B8A7] transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-400 hover:text-[#14B8A7] transition-colors">
              <Youtube className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Main Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <h4 className="font-semibold mb-4 text-white">Organization</h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-gray-400 hover:text-[#14B8A7] transition-colors">About Us</Link></li>
              <li><Link href="/projects" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Our Projects</Link></li>
              <li><Link href="/blog" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Blog</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-white">Resources</h4>
            <ul className="space-y-2">
              <li><Link href="/resources" className="text-gray-400 hover:text-[#14B8A7] transition-colors">All Resources</Link></li>
              <li><Link href="/resources#guides" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Guides</Link></li>
              <li><Link href="/resources#templates" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Templates</Link></li>
              <li><Link href="/resources#documents" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Documents</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-white">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/donate" className="text-gray-400 hover:text-[#14B8A7] transition-colors flex items-center gap-2"><Heart className="w-4 h-4" /> Donate</Link></li>
              <li><Link href="/volunteer" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Volunteer</Link></li>
              <li><Link href="/partner" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Partner With Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-gray-400 hover:text-[#14B8A7] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="max-w-lg mx-auto mb-10 text-center">
          <h3 className="text-lg font-semibold mb-2">Stay Connected</h3>
          <p className="text-gray-400 mb-4">Get updates on our latest initiatives and resources.</p>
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
