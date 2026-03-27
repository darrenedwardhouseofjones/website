"use client";

import Link from "next/link";
import { CheckCircle, Mail, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function ConfirmationClient() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center"
        >
          {/* Success Icon */}
          <div className="mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Welcome, Peace Ambassador!
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-gray-600 mb-8">
            Your registration has been successfully completed.
          </p>

          {/* What Happens Next */}
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            What Happens Next?
          </h2>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#14B8A7]/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-[#14B8A7]" />
              </div>
              <div className="text-left">
                <h3 className="font-medium text-gray-900">Confirmation Email</h3>
                <p className="text-sm text-gray-600">
                  You&apos;ll receive a confirmation email with your registration details
                  and membership information.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#14B8A7]/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-[#14B8A7]" />
              </div>
              <div className="text-left">
                <h3 className="font-medium text-gray-900">Ambassador Profile</h3>
                <p className="text-sm text-gray-600">
                  Access your personalized dashboard to manage your profile,
                  connect with other ambassadors, and track your contributions.
                </p>
              </div>
            </div>
          </div>

          {/* Pay It Forward Acknowledgment */}
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-6 mt-8">
            <p className="text-gray-700">
              <span className="font-semibold">Thank you for your support!</span> Your
              contribution helps us build a more peaceful and cooperative world.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#14B8A7] text-white rounded-xl font-semibold hover:bg-[#0d9485] transition-colors"
            >
              Return Home
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/resources"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Explore Resources
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
