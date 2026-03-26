"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Users, Shield, Globe } from "lucide-react";

export default function JoinSection() {
  const benefits = [
    {
      icon: Shield,
      title: "Global Recognition",
      description: "Become a recognized Peace Ambassador in our worldwide network",
    },
    {
      icon: Users,
      title: "Community Access",
      description: "Connect with like-minded individuals committed to positive change",
    },
    {
      icon: Globe,
      title: "Diplomatic Resources",
      description: "Access exclusive resources, documents, and frameworks",
    },
    {
      icon: Heart,
      title: "Make an Impact",
      description: "Contribute to humanitarian projects and global initiatives",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-white to-[#14B8A7]/5">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="inline-block px-4 py-1.5 bg-[#14B8A7]/10 text-[#14B8A7] text-sm font-semibold rounded-full mb-4">
              Join Our Mission
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Become a Peace Ambassador
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Join our global community of individuals committed to sovereignty, diplomacy,
              and humanitarian action. Your journey starts here.
            </p>
          </motion.div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-[#14B8A7]/20 transition-all"
              >
                <div className="w-12 h-12 bg-[#14B8A7]/10 rounded-lg flex items-center justify-center mb-4">
                  <benefit.icon className="w-6 h-6 text-[#14B8A7]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* CTA Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-[#14B8A7] to-[#0D9485] rounded-2xl p-8 md:p-12 text-center text-white"
          >
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to Make a Difference?
            </h3>
            <p className="text-white/90 mb-6 max-w-xl mx-auto">
              Starting from just $99 for individuals or $49.99 for seniors (65+).
              Family packages also available.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/join"
                className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-[#14B8A7] bg-white hover:bg-gray-100 transition-colors"
              >
                Join Now
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-white border-2 border-white/50 hover:bg-white/10 transition-colors"
              >
                Learn More
              </Link>
            </div>
            <p className="text-sm text-white/70 mt-6">
              Can&apos;t afford it?{" "}
              <Link href="/join/hardship" className="underline hover:text-white">
                Apply under hardship
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
