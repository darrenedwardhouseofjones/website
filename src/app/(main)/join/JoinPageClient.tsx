"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Check, Users, Heart, Shield, Globe, Sparkles } from "lucide-react";

interface AmbassadorPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  currency: string;
  adults: number;
  children: number;
  maxChildren: number | null;
  minAge: number | null;
  maxAge: number | null;
  color: string | null;
  sortOrder: number;
}

interface Pool {
  available: number;
  reserved: number;
  total: number;
}

interface JoinPageClientProps {
  packages: AmbassadorPackage[];
  pool: Pool;
}

function formatPrice(cents: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

const benefits = [
  {
    icon: Shield,
    title: "Official Ambassador Status",
    description: "Become a recognized Peace Ambassador with official credentials",
  },
  {
    icon: Globe,
    title: "Global Community",
    description: "Connect with like-minded individuals from around the world",
  },
  {
    icon: Users,
    title: "Exclusive Resources",
    description: "Access member-only documents, guides, and toolkits",
  },
  {
    icon: Heart,
    title: "Make a Difference",
    description: "Contribute to global peace, sovereignty, and cooperation",
  },
];

export default function JoinPageClient({ packages, pool }: JoinPageClientProps) {
  const [selectedPackage, setSelectedPackage] = useState<AmbassadorPackage | null>(null);

  const handleSelectPackage = (pkg: AmbassadorPackage) => {
    setSelectedPackage(pkg);
  };

  const handleContinue = () => {
    if (selectedPackage) {
      // Store selection in sessionStorage for payment page
      sessionStorage.setItem("selectedPackage", JSON.stringify(selectedPackage));
      window.location.href = `/join/payment?package=${selectedPackage.slug}`;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#14B8A7] to-[#0D9485] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Become a Peace Ambassador
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Join our global community of Peace Ambassadors working towards
              sovereignty, diplomacy, and world cooperation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            What You'll Receive
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center p-6"
                >
                  <div className="w-14 h-14 rounded-full bg-[#14B8A7]/10 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-7 h-7 text-[#14B8A7]" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-gray-600">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Package Selection */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Choose Your Package
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Select the package that best fits your situation. Family packages
              allow you to register multiple family members at once.
            </p>
          </div>

          {/* Pay It Forward Pool */}
          {pool.available > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-6 mb-10 max-w-2xl mx-auto"
            >
              <div className="flex items-center gap-3">
                <Heart className="w-8 h-8 text-pink-500" />
                <div>
                  <h3 className="font-semibold text-gray-900">
                    💝 Pay It Forward Pool
                  </h3>
                  <p className="text-sm text-gray-600">
                    <span className="font-bold text-pink-600">
                      {pool.available} sponsored spot{pool.available !== 1 ? "s" : ""}{" "}
                      available
                    </span>{" "}
                    for those facing hardship.
                  </p>
                </div>
              </div>
              <Link
                href="/join/hardship"
                className="mt-4 inline-flex items-center text-sm text-pink-600 hover:text-pink-700 font-medium"
              >
                Can't afford it? Apply under hardship →
              </Link>
            </motion.div>
          )}

          {/* Package Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {packages.map((pkg, index) => {
              const isSelected = selectedPackage?.id === pkg.id;
              const totalPeople = pkg.adults + pkg.children;

              return (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <button
                    onClick={() => handleSelectPackage(pkg)}
                    className={`w-full text-left p-6 rounded-2xl border-2 transition-all h-full ${
                      isSelected
                        ? "border-[#14B8A7] bg-[#14B8A7]/5 shadow-lg ring-2 ring-[#14B8A7]/20"
                        : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-gray-900">
                        {pkg.name}
                      </h3>
                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-[#14B8A7] flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mb-4">
                      <span className="text-3xl font-bold text-gray-900">
                        {formatPrice(pkg.price, pkg.currency)}
                      </span>
                      <span className="text-gray-500 text-sm ml-1">
                        one-time
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mb-4">
                      {pkg.description}
                    </p>

                    {/* People */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Users className="w-4 h-4" />
                        <span>
                          {pkg.adults} Adult{pkg.adults !== 1 ? "s" : ""}
                        </span>
                      </div>
                      {pkg.children > 0 && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <Users className="w-4 h-4" />
                          <span>
                            {pkg.children}{" "}
                            {pkg.maxChildren && pkg.maxChildren > pkg.children
                              ? `-${pkg.maxChildren}`
                              : ""}{" "}
                            Children
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Age Restriction */}
                    {pkg.minAge !== null && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-xs text-gray-500">
                          {pkg.maxAge
                            ? `Ages ${pkg.minAge}-${pkg.maxAge}`
                            : `Ages ${pkg.minAge}+`}
                        </p>
                      </div>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Continue Button */}
          <div className="text-center">
            <button
              onClick={handleContinue}
              disabled={!selectedPackage}
              className={`inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                selectedPackage
                  ? "bg-[#14B8A7] text-white hover:bg-[#0D9485] shadow-lg hover:shadow-xl"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Continue to Registration
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </button>
            {!selectedPackage && (
              <p className="text-sm text-gray-500 mt-2">
                Select a package to continue
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Hardship Link */}
      {pool.available === 0 && (
        <section className="py-12 bg-gray-100">
          <div className="container mx-auto px-4 text-center">
            <p className="text-gray-600 mb-4">
              Facing financial hardship? We may be able to help.
            </p>
            <Link
              href="/join/hardship"
              className="inline-flex items-center gap-2 text-[#14B8A7] hover:text-[#0D9485] font-medium"
            >
              <Heart className="w-5 h-5" />
              Apply under hardship scheme
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
