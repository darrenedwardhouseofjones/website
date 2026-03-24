"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { ChevronRight } from "lucide-react";

interface AboutSectionProps {
  title?: string;
  description?: string;
  image?: string;
  stats?: { label: string; value: string }[];
}

export default function AboutSection({
  title = "Who We Are",
  description = "New World Alliances is a global platform dedicated to sovereignty, diplomacy, and practical cooperation. We empower individuals and communities to reclaim their agency and build a better world for future generations.",
  image = "/images/about.jpg",
  stats = [
    { label: "Countries", value: "50+" },
    { label: "Communities", value: "500+" },
    { label: "Resources", value: "1000+" },
  ],
}: AboutSectionProps) {
  return (
    <section className="py-16 lg:py-24 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image Column - Slide from Left */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative h-[400px] rounded-xl overflow-hidden"
          >
            <Image
              src={image}
              alt="About New World Alliances"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

          {/* Content Column - Slide from Right */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              {title}
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              {description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-3xl font-bold text-[#14B8A7]">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <motion.a
              href="/about"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center bg-[#14B8A7] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0D9485] transition-colors"
            >
              Learn More
              <ChevronRight className="w-4 h-4 ml-1" />
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
