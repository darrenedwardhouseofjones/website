"use client";
import { motion } from "framer-motion";
import Image from "next/image";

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
    <section className="section-lg bg-gray-50">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image Column - Slide from Left */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative h-[400px] lg:h-[500px] rounded-lg overflow-hidden"
          >
            <Image
              src={image || "/images/placeholder.jpg"}
              alt={title}
              fill="blur"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </motion.div>

          {/* Content Column - Slide from Right */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          className="space-y-6"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {title}
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              {description}
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-6 mt-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-4xl font-bold text-[#14B8A7]">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <motion.a
              href="/about"
              initial={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05, y: 0 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="inline-block bg-[#14B8A7] text-white px-6 py-3 rounded-lg font-semibold"
            >
              Learn More
              <ChevronRight className="w-4 h-4 inline ml-1" />
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
