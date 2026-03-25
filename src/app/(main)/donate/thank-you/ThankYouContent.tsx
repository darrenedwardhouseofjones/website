"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { HeartIcon, CheckCircleIcon, DocumentArrowDownIcon, ShareIcon } from "@heroicons/react/24/outline";

interface Donation {
  id: string;
  amount: number;
  currency: string;
  donationType: string;
  status: string;
  email: string;
  name: string | null;
  createdAt: string;
  processedAt: string | null;
  bankReference?: string | null;
}

export default function ThankYouContent() {
  const searchParams = useSearchParams();
  const donationId = searchParams.get("donation");
  const [donation, setDonation] = useState<Donation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (donationId) {
      fetchDonation();
    } else {
      setIsLoading(false);
    }
  }, [donationId]);

  const fetchDonation = async () => {
    try {
      const response = await fetch(`/api/donations/${donationId}`);
      if (response.ok) {
        const data = await response.json();
        setDonation(data.donation);
      }
    } catch (error) {
      console.error("Failed to fetch donation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatMoney = (cents: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const generateReceiptNumber = (id: string) => {
    return `DON-NWA-${id.slice(0, 4).toUpperCase()}-${id.slice(-4).toUpperCase()}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-24 w-24 bg-gray-200 rounded-full mb-4 mx-auto"></div>
          <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-64"></div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#14B8A7]/10 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#14B8A7] to-[#0D9485] px-8 py-12 text-center text-white">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <HeartIcon className="w-10 h-10" />
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl md:text-4xl font-bold mb-2"
              >
                Thank You!
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-white/90"
              >
                Your koha makes a real difference
              </motion.p>
            </div>

            {/* Content */}
            <div className="px-8 py-8">
              {donation ? (
                <>
                  {/* Amount */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-center mb-8"
                  >
                    <p className="text-gray-500 text-sm mb-1">Your gift of</p>
                    <p className="text-4xl font-bold text-[#14B8A7]">
                      {formatMoney(donation.amount, donation.currency)}
                    </p>
                    {donation.donationType !== "ONE_TIME" && (
                      <p className="text-gray-500 text-sm mt-1">
                        {donation.donationType === "MONTHLY" ? "Monthly" : "Yearly"} donation
                      </p>
                    )}
                  </motion.div>

                  {/* Receipt Details */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-gray-50 rounded-xl p-6 mb-8"
                  >
                    <h2 className="font-semibold text-gray-900 mb-4">Donation Summary</h2>
                    <dl className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Amount</dt>
                        <dd className="font-medium text-gray-900">
                          {formatMoney(donation.amount, donation.currency)} {donation.currency}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Type</dt>
                        <dd className="font-medium text-gray-900">
                          {donation.donationType === "ONE_TIME"
                            ? "One-time"
                            : donation.donationType === "MONTHLY"
                            ? "Monthly"
                            : "Yearly"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Reference</dt>
                        <dd className="font-medium text-gray-900">
                          {generateReceiptNumber(donation.id)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Date</dt>
                        <dd className="font-medium text-gray-900">
                          {formatDate(donation.processedAt || donation.createdAt)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Status</dt>
                        <dd className="flex items-center gap-1">
                          <CheckCircleIcon className="w-4 h-4 text-green-500" />
                          <span className="font-medium text-green-700">
                            {donation.status === "SUCCEEDED"
                              ? "Confirmed"
                              : donation.status === "PROCESSING"
                              ? "Processing"
                              : donation.status}
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </motion.div>

                  {/* Bank Transfer Instructions */}
                  {donation.bankReference && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.65 }}
                      className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8"
                    >
                      <h3 className="font-semibold text-yellow-800 mb-2">Bank Transfer Instructions</h3>
                      <p className="text-sm text-yellow-700 mb-3">
                        Please complete your transfer using the reference below:
                      </p>
                      <p className="text-lg font-bold text-yellow-900 bg-white rounded-lg px-4 py-2 inline-block">
                        Reference: {donation.bankReference}
                      </p>
                    </motion.div>
                  )}
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center mb-8"
                >
                  <p className="text-gray-600">
                    Thank you for your generous donation to New World Alliances.
                    A receipt has been sent to your email.
                  </p>
                </motion.div>
              )}

              {/* What Your Koha Supports */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mb-8"
              >
                <h2 className="font-semibold text-gray-900 mb-4">What Your Koha Supports</h2>
                <ul className="space-y-2">
                  {[
                    "Document resources for communities",
                    "Diplomatic frameworks development",
                    "Humanitarian projects worldwide",
                    "Platform maintenance and hosting",
                    "Community outreach programs",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-600">
                      <CheckCircleIcon className="w-5 h-5 text-[#14B8A7]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap gap-3"
              >
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  <DocumentArrowDownIcon className="w-4 h-4" />
                  Download Receipt
                </button>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  <ShareIcon className="w-4 h-4" />
                  Share
                </button>
                <Link
                  href="/"
                  className="flex-1 py-2 bg-[#14B8A7] text-white text-center font-semibold rounded-lg hover:bg-[#0D9485] transition-colors"
                >
                  Return Home
                </Link>
              </motion.div>

              {/* Email Notice */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="text-sm text-gray-500 text-center mt-6"
              >
                A receipt has been sent to {donation?.email || "your email"}.
              </motion.p>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
