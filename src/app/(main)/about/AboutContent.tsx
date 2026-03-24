"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  Scale,
  Users,
  Globe,
  BookOpen,
  Heart,
  ChevronRight,
  Target,
  Lightbulb,
  Handshake,
  Gavel,
  Map
} from "lucide-react";

const pillars = [
  {
    icon: Shield,
    title: "Sovereignty & Lawful Governance",
    description: "Clarifying and reclaiming lawful jurisdiction through existing constitutions and international law.",
  },
  {
    icon: Scale,
    title: "Diplomatic Architecture",
    description: "Translating abstract patterns of the United Nations into grounded, actionable, people-first governance models.",
  },
  {
    icon: Users,
    title: "Community Empowerment",
    description: "Ensuring that unity does not mean uniformity, and that diplomacy serves liberation not control.",
  },
  {
    icon: Globe,
    title: "Global Cooperation",
    description: "Building alliances across nations while protecting the inherent sovereignty of individuals.",
  },
];

const threePillars = [
  {
    number: 1,
    icon: Gavel,
    title: "Sovereignty & Lawful Governance",
    description: "Clarifying and reclaiming lawful jurisdiction so that people and nations are governed by consent, not by presumption, coercion, or opaque systems.",
  },
  {
    number: 2,
    icon: Handshake,
    title: "People-First Diplomacy",
    description: "Designing diplomatic frameworks that prioritise human dignity, local autonomy, and fair participation in decision-making at every level.",
  },
  {
    number: 3,
    icon: Map,
    title: "Practical Global Cooperation",
    description: "Aligning with constructive aspects of global initiatives while providing lawful checks, balances, and remedies where power has overreached.",
  },
];

const values = [
  {
    icon: Target,
    title: "Accountability",
    description: "Ensuring global structures remain accountable to the people they claim to serve.",
  },
  {
    icon: Lightbulb,
    title: "Transparency",
    description: "Making complex governance models accessible and understandable for all.",
  },
  {
    icon: Handshake,
    title: "Collaboration",
    description: "Working together with aligned individuals, communities, and organisations.",
  },
  {
    icon: Heart,
    title: "Humanity First",
    description: "Guardians of humanity's agency in an emergent world.",
  },
];

const getInvolvedSteps = [
  {
    step: 1,
    title: "Read the Foundational Ordinances",
    description: "Establish your grounding in lawful governance by reviewing our core documents.",
  },
  {
    step: 2,
    title: "Watch Sir Larry Discussions",
    description: "Gain deeper context and lived experience through our educational content.",
  },
  {
    step: 3,
    title: "Share Resources",
    description: "Distribute these resources with aligned individuals, communities, and organisations.",
  },
  {
    step: 4,
    title: "Register Your Interest",
    description: "Complete the sign-up form to participate in emerging initiatives under New World Alliances.",
  },
];

export default function AboutContent() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#1F2937] to-[#0A0A1F] text-white py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              About <span className="text-[#14B8A7]">New World Alliances</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 leading-relaxed">
              Guardians of Humanity&apos;s Agency in an Emergent World
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-[#F97316] font-semibold uppercase tracking-wider text-sm">
                Our Mission
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1F2937] mt-4 mb-6">
                Ensuring Accountability & Sovereignty
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
                Ensuring that emerging global structures remain accountable to the people they claim to serve, while protecting the inherent sovereignty of nations and individuals.
              </p>
            </motion.div>

            {/* Three Pillars */}
            <div className="grid md:grid-cols-3 gap-8">
              {threePillars.map((pillar, index) => (
                <motion.div
                  key={pillar.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="bg-gradient-to-br from-[#14B8A7]/5 to-[#0D9485]/10 rounded-2xl p-8 h-full border border-[#14B8A7]/20 hover:border-[#14B8A7]/40 transition-colors">
                    {/* Pillar Number Badge */}
                    <div className="absolute -top-4 left-8 bg-[#14B8A7] text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Pillar {pillar.number}
                    </div>

                    <div className="pt-4">
                      <div className="w-14 h-14 bg-[#14B8A7]/10 rounded-xl flex items-center justify-center mb-4">
                        <pillar.icon className="w-7 h-7 text-[#14B8A7]" />
                      </div>
                      <h3 className="text-xl font-bold text-[#1F2937] mb-3">
                        {pillar.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Mission Statement */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
              className="mt-16 text-center"
            >
              <p className="text-lg text-gray-600 leading-relaxed max-w-4xl mx-auto">
                New World Alliances and its diplomatic architecture are positioned not as antagonists to global cooperation but as guardians of humanity&apos;s agency in an emergent world. We translate the abstract patterns of the United Nations into grounded, actionable, people-first governance models, ensuring that unity does not mean uniformity, and that diplomacy serves liberation not control.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Who Are NWA Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-[#F97316] font-semibold uppercase tracking-wider text-sm">
                Overview
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1F2937] mt-4">
                Who Are NWA?
              </h2>
              <p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">
                An accessible walk-through of the origin, intent, and architecture of New World Alliances.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pillars.map((pillar, index) => (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow"
                >
                  <pillar.icon className="w-10 h-10 text-[#14B8A7] mb-4" />
                  <h3 className="text-lg font-bold text-[#1F2937] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {pillar.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-[#1F2937] text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-[#14B8A7] font-semibold uppercase tracking-wider text-sm">
                Our Values
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mt-4">
                What We Stand For
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center p-6"
                >
                  <div className="w-16 h-16 bg-[#14B8A7]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-8 h-8 text-[#14B8A7]" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">
                    {value.title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How to Get Involved Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-[#F97316] font-semibold uppercase tracking-wider text-sm">
                Get Involved
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1F2937] mt-4">
                How to Get Involved
              </h2>
              <p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">
                Whether you are a community leader, a diplomat, a farmer, or simply a concerned human being, there is a role for you in this unfolding architecture.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {getInvolvedSteps.map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="bg-gray-50 rounded-xl p-6 h-full hover:bg-gray-100 transition-colors">
                    <div className="w-10 h-10 bg-[#F97316] text-white rounded-full flex items-center justify-center font-bold text-lg mb-4">
                      {step.step}
                    </div>
                    <h3 className="text-lg font-bold text-[#1F2937] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <Link
                href="/contact"
                className="inline-flex items-center bg-[#F97316] text-white px-8 py-4 rounded-lg font-semibold hover:bg-[#EA580C] transition-colors"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Register Your Interest
                <ChevronRight className="w-5 h-5 ml-2" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#14B8A7] to-[#0D9485]">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Ready to Make a Difference?
              </h2>
              <p className="text-xl text-white/90 mb-8">
                Join us in building a world where diplomacy serves liberation, not control.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/resources"
                  className="inline-flex items-center bg-white text-[#14B8A7] px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  Explore Resources
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center bg-[#F97316] text-white px-8 py-4 rounded-lg font-semibold hover:bg-[#EA580C] transition-colors"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Get Involved
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
