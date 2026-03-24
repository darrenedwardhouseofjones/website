"use client";
import Link from "next/link";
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
      <Image
        src={backgroundImage}
        alt="CTA Background"
        fill="blur"
        className="absolute inset-0 top-0 left-0 w-full h-full object-cover z-0 z-0"
        priority={false}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center mb-4"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-3xl md:text-4xl font-bold text-gray-900"
          >
            {title}
          </motion.p>
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-lg text-gray-600 mb-2"
          {subtitle}
        </motion.p>
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-base text-gray-500"
          {description}
        </motion.div>
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="mt-6 flex flex-col sm:flex-row gap-4"
            <Link href={primaryButtonHref}>
              <motion.a
                href={primaryButtonHref}
                initial={{ opacity: 0, y: 20 }}
                whileHover={{ scale: 1.05, y: 0 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="inline-flex items-center px-6 py-3 rounded-lg font-semibold text-white bg-[#14B8A7] hover:bg-[#0D9485]"
              {primaryButtonText}
            </Link>
            <Link href={secondaryButtonHref}>
              <motion.a
                href={secondaryButtonHref}
                initial={{ opacity: 0, y: 20 }}
                whileHover={{ scale: 1.05, y: 0 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="inline-flex items-center px-6 py-3 rounded-lg font-semibold text-gray-700 border-2 border-gray-300 hover:border-[#14B8A7] hover:text-[#14B8A7]"
              {secondaryButtonText}
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}