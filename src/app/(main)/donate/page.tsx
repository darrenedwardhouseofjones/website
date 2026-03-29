"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import DonateModal from "@/components/donations/DonateModal";
import { HeartIcon } from "@heroicons/react/24/outline";

export default function DonatePage() {
  const [showModal, setShowModal] = useState(false);

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#14B8A7]/10 to-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#292524] to-[#1C1917] text-white py-24 lg:py-32">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <HeartIcon className="w-16 h-16 mx-auto mb-6 text-[#F97316]/80" />
            <h1 className="text-2xl md:text-3xl font-bold mb-4">
              Support Our <span className="text-[#F97316]">Mission</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Your koha (gift) helps us continue building a world where humanity&apos;s
              agency is protected and sovereignty is respected.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* CTA Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-12"
          >
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                Make a Difference Today
              </h2>
              <p className="text-gray-600 mb-8 max-w-xl mx-auto">
                Every contribution, no matter the size, helps us support communities
                worldwide through humanitarian projects, diplomatic frameworks, and
                practical resources for global change.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#14B8A7] text-white text-lg font-semibold rounded-xl hover:bg-[#0D9485] transition-colors shadow-lg hover:shadow-xl"
              >
                <HeartIcon className="w-5 h-5" />
                Donate Now
              </button>
            </div>
          </motion.div>

          {/* Impact Section */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              {
                title: "Humanitarian Projects",
                description: "Support solar energy in Congo, clean water in Kenya, and disaster relief worldwide.",
                icon: "🌍",
              },
              {
                title: "Community Resources",
                description: "Fund document resources, diplomatic frameworks, and educational materials.",
                icon: "📚",
              },
              {
                title: "Global Cooperation",
                description: "Enable sovereignty, diplomacy, and global cooperation initiatives.",
                icon: "🤝",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 text-center"
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Payment Methods */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-50 rounded-xl p-6"
          >
            <h3 className="font-semibold text-gray-900 mb-4 text-center">
              Accepted Payment Methods
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
                <span className="text-gray-600">Credit/Debit Card</span>
                <span className="text-xs text-gray-400 ml-2">(Stripe)</span>
              </div>
              <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
                <span className="text-gray-600">PayPal</span>
              </div>
              <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
                <span className="text-gray-600">Bank Transfer</span>
                <span className="text-xs text-gray-400 ml-2">(NZ only)</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Donation Modal */}
      <DonateModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        source="donate-page"
      />
    </main>
  );
}
