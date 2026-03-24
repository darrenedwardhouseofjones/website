"use client";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

interface CTASectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  backgroundImage?: string;
}

export default function CTASection({
  title = "Make a Difference Today",
  subtitle = "Your koha helps us continue our mission of sovereignty, diplomacy, and global cooperation.",
  description = "Every contribution, big or small, makes a real impact. Join us in building a world where humanity's agency is protected and sovereignty is respected.",
  primaryButtonText = "Donate Now",
  primaryButtonHref = "/donate",
  secondaryButtonText = "Learn More",
  secondaryButtonHref = "/about",
  backgroundImage = "/images/cta-bg.jpg",
}: CTASectionProps) {
  return (
    <section className="relative py-16 lg:py-24 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={backgroundImage}
          alt="CTA Background"
          fill
          className="object-cover"
          priority={false}
        />
        <div className="absolute inset-0 bg-[#14B8A7]/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-3xl md:text-4xl font-bold text-white mb-4"
        >
          {title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-lg md:text-xl text-white/90 mb-4"
        >
          {subtitle}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-base text-white/80 mb-8"
        >
          {description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex flex-col sm:flex-row justify-center gap-4"
        >
          <Link
            href={primaryButtonHref}
            className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-[#14B8A7] bg-white hover:bg-gray-100 transition-colors"
          >
            {primaryButtonText}
          </Link>
          <Link
            href={secondaryButtonHref}
            className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-white border-2 border-white hover:bg-white/10 transition-colors"
          >
            {secondaryButtonText}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
