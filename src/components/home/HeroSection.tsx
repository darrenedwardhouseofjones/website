"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  backgroundImage?: string;
}

export default function HeroSection({
  title = "Building a World of Unity & Sovereignty",
  subtitle = "Empowering communities through diplomacy, cooperation, and practical resources for global change",
  primaryCtaText = "Get Involved",
  primaryCtaHref = "/about",
  secondaryCtaText = "Support Our Mission",
  secondaryCtaHref = "/donate",
  backgroundImage = "/images/hero-bg.jpg",
}: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 top-0 left-0 w-full h-full object-cover z-0 z-0"
        src={backgroundImage || "/images/placeholder.jpg"}
        alt="Hero background"
        fill="blur"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 top-0 left-0 w-full h-full bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-heading text-4xl md:text-5xl font-bold text-white mb-8"
            {title}
          </motion.div>
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-xl md:text-2xl text-white/90 max-w-2xl mb-4"
            {subtitle}
          </motion.div>
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-lg text-white/90 max-w-2xl mb-6"
            {subtitle}
          </motion.div>
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex flex-wrap justify-center gap-4 mt-8"
            <motion.a
              key="primary"
              href={primaryCtaHref}
              initial={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="btn-primary px-6 py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl"
            {primaryCtaText}
            </motion.a>
              key="secondary"
              href={secondaryCtaHref}
              initial={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="btn-accent px-6 py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl"
              {secondaryCtaText}
            </motion.a>
          </div>
        </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="absolute bottom-8 left-1/2 w-full h-12 animate-bounce"
        alt="Scroll indicator"
      />
    </section>
  );
}
