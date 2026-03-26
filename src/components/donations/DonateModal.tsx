"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  XMarkIcon,
  CreditCardIcon,
  GlobeAltIcon,
  BanknotesIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";
import StripePaymentForm from "@/components/payments/StripePaymentForm";

interface DonateModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign?: string;
  source?: string;
  projectId?: string;
}

interface PaymentSettings {
  stripeEnabled: boolean;
  stripePublishableKey: string | null;
  paypalEnabled: boolean;
  paypalClientId: string | null;
  bankTransferEnabled: boolean;
  bankCountry: string;
  bankName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankRoutingNumber: string | null;
  bankInstructions: string | null;
  defaultCurrency: string;
  minDonationAmount: number;
  suggestedAmounts: number[];
}

export default function DonateModal({
  isOpen,
  onClose,
  campaign,
  source,
  projectId,
}: DonateModalProps) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [amount, setAmount] = useState(2500); // Default $25
  const [customAmount, setCustomAmount] = useState("");
  const [donationType, setDonationType] = useState<"ONE_TIME" | "MONTHLY" | "YEARLY">("ONE_TIME");
  const [paymentMethod, setPaymentMethod] = useState<"STRIPE" | "PAYPAL" | "BANK_TRANSFER">("STRIPE");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [showDedication, setShowDedication] = useState(false);
  const [dedication, setDedication] = useState("");

  // Payment state
  const [paymentData, setPaymentData] = useState<Record<string, unknown>>({});
  const [donationRef, setDonationRef] = useState("");

  // Fetch payment settings
  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/donations");
      const data = await response.json();
      setSettings(data);

      // Set default payment method
      if (data.stripeEnabled) {
        setPaymentMethod("STRIPE");
      } else if (data.paypalEnabled) {
        setPaymentMethod("PAYPAL");
      } else if (data.bankTransferEnabled) {
        setPaymentMethod("BANK_TRANSFER");
      }

      // Set default amount
      if (data.suggestedAmounts?.length > 0) {
        setAmount(data.suggestedAmounts[1] || data.suggestedAmounts[0]);
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  };

  const handleAmountSelect = (value: number) => {
    setAmount(value);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    if (value) {
      const dollars = parseFloat(value);
      if (!isNaN(dollars)) {
        setAmount(Math.round(dollars * 100));
      }
    }
  };

  const handleSubmit = async () => {
    if (!email) {
      setError("Email is required");
      return;
    }

    if (amount < (settings?.minDonationAmount || 100)) {
      setError(`Minimum donation is $${(settings?.minDonationAmount || 100) / 100}`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/donations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          currency: settings?.defaultCurrency || "USD",
          donationType,
          paymentMethod,
          email,
          name: isAnonymous ? null : name,
          isAnonymous,
          country,
          message: message || null,
          dedication: dedication || null,
          campaign,
          source,
          projectId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create donation");
      }

      setDonationRef(data.donation.reference);
      setPaymentData(data.payment);

      // Handle payment based on method
      if (paymentMethod === "STRIPE") {
        // Redirect to Stripe Elements payment
        setStep(3);
      } else if (paymentMethod === "PAYPAL" && data.payment.approvalUrl) {
        // Redirect to PayPal
        window.location.href = data.payment.approvalUrl;
      } else if (paymentMethod === "BANK_TRANSFER") {
        // Show bank details
        setStep(3);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process donation");
    } finally {
      setIsLoading(false);
    }
  };

  const formatMoney = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: settings?.defaultCurrency || "USD",
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  const resetModal = () => {
    setStep(1);
    setError(null);
    setPaymentData({});
    setDonationRef("");
    setMessage("");
    setDedication("");
    setShowDedication(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (!settings) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <HeartIcon className="w-6 h-6 text-[#14B8A7]" />
                <h2 className="text-xl font-bold text-gray-900">Support New World Alliances</h2>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XMarkIcon className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {step === 1 && (
                <>
                  {/* Intro */}
                  <p className="text-gray-600 mb-6">
                    Your <span className="font-medium text-[#14B8A7]">koha</span> (gift) helps us continue our mission
                    of sovereignty, diplomacy, and global cooperation.
                  </p>

                  {/* Amount Selection */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Select Amount
                    </label>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {settings.suggestedAmounts.map((amt) => (
                        <button
                          key={amt}
                          onClick={() => handleAmountSelect(amt)}
                          className={`py-3 px-4 rounded-lg border-2 font-semibold transition-colors ${
                            amount === amt && !customAmount
                              ? "border-[#14B8A7] bg-[#14B8A7] text-white"
                              : "border-gray-200 hover:border-[#14B8A7] text-gray-700"
                          }`}
                        >
                          {formatMoney(amt)}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        placeholder="Custom amount"
                        value={customAmount}
                        onChange={(e) => handleCustomAmountChange(e.target.value)}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                        min={settings.minDonationAmount / 100}
                      />
                    </div>
                  </div>

                  {/* Donation Type */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Frequency
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "ONE_TIME", label: "One-time" },
                        { value: "MONTHLY", label: "Monthly" },
                        { value: "YEARLY", label: "Yearly" },
                      ].map((type) => (
                        <button
                          key={type.value}
                          onClick={() => setDonationType(type.value as typeof donationType)}
                          className={`py-2 px-4 rounded-lg border-2 font-medium transition-colors ${
                            donationType === type.value
                              ? "border-[#14B8A7] bg-[#14B8A7] text-white"
                              : "border-gray-200 hover:border-[#14B8A7] text-gray-700"
                          }`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Payment Method
                    </label>
                    <div className="space-y-2">
                      {settings.stripeEnabled && (
                        <button
                          onClick={() => setPaymentMethod("STRIPE")}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
                            paymentMethod === "STRIPE"
                              ? "border-[#14B8A7] bg-[#14B8A7]/5"
                              : "border-gray-200 hover:border-[#14B8A7]"
                          }`}
                        >
                          <CreditCardIcon className="w-5 h-5 text-gray-600" />
                          <span className="font-medium">Credit/Debit Card</span>
                          <span className="text-xs text-gray-500 ml-auto">via Stripe</span>
                        </button>
                      )}
                      {settings.paypalEnabled && (
                        <button
                          onClick={() => setPaymentMethod("PAYPAL")}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
                            paymentMethod === "PAYPAL"
                              ? "border-[#14B8A7] bg-[#14B8A7]/5"
                              : "border-gray-200 hover:border-[#14B8A7]"
                          }`}
                        >
                          <GlobeAltIcon className="w-5 h-5 text-gray-600" />
                          <span className="font-medium">PayPal</span>
                        </button>
                      )}
                      {settings.bankTransferEnabled && (
                        <button
                          onClick={() => setPaymentMethod("BANK_TRANSFER")}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
                            paymentMethod === "BANK_TRANSFER"
                              ? "border-[#14B8A7] bg-[#14B8A7]/5"
                              : "border-gray-200 hover:border-[#14B8A7]"
                          }`}
                        >
                          <BanknotesIcon className="w-5 h-5 text-gray-600" />
                          <span className="font-medium">Bank Transfer</span>
                          <span className="text-xs text-gray-500 ml-auto">
                            ({settings.bankCountry} only)
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-[#14B8A7] text-white font-semibold rounded-lg hover:bg-[#0D9485] transition-colors"
                  >
                    Continue - {formatMoney(amount)}
                    {donationType !== "ONE_TIME" && (
                      <span className="text-sm">
                        /{donationType === "MONTHLY" ? "mo" : "yr"}
                      </span>
                    )}
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  {/* Donor Details */}
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        disabled={isAnonymous}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Country
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                      >
                        <option value="">Select country</option>
                        <option value="NZ">New Zealand</option>
                        <option value="AU">Australia</option>
                        <option value="US">United States</option>
                        <option value="GB">United Kingdom</option>
                        <option value="CA">Canada</option>
                        <option value="DE">Germany</option>
                        <option value="FR">France</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>

                    {/* Checkboxes */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isAnonymous}
                          onChange={(e) => setIsAnonymous(e.target.checked)}
                          className="w-4 h-4 text-[#14B8A7] border-gray-300 rounded focus:ring-[#14B8A7]"
                        />
                        <span className="text-sm text-gray-600">Make this donation anonymous</span>
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={showDedication}
                          onChange={(e) => setShowDedication(e.target.checked)}
                          className="w-4 h-4 text-[#14B8A7] border-gray-300 rounded focus:ring-[#14B8A7]"
                        />
                        <span className="text-sm text-gray-600">Dedicate this donation (in honor/memory)</span>
                      </label>
                    </div>

                    {showDedication && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Dedication
                        </label>
                        <input
                          type="text"
                          value={dedication}
                          onChange={(e) => setDedication(e.target.value)}
                          placeholder="In memory of..."
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Message (optional)
                      </label>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Add a message of support..."
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="flex-1 py-3 bg-[#14B8A7] text-white font-semibold rounded-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50"
                    >
                      {isLoading ? "Processing..." : `Complete Donation - ${formatMoney(amount)}`}
                    </button>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  {paymentMethod === "STRIPE" && paymentData.clientSecret && (
                    <div>
                      <div className="mb-4 p-3 bg-[#14B8A7]/5 rounded-lg">
                        <p className="text-sm text-gray-600">
                          Donation Reference: <span className="font-semibold">{donationRef}</span>
                        </p>
                      </div>
                      <StripePaymentForm
                        clientSecret={paymentData.clientSecret as string}
                        publishableKey={settings.stripePublishableKey || ""}
                        amount={amount}
                        currency={settings?.defaultCurrency || "USD"}
                        onSuccess={() => {
                          resetModal();
                          onClose();
                        }}
                        onCancel={() => setStep(2)}
                      />
                    </div>
                  )}

                  {paymentMethod === "BANK_TRANSFER" && paymentData.bankDetails && (
                    <div>
                      <div className="bg-[#14B8A7]/5 rounded-lg p-4 mb-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Bank Transfer Details</h3>
                        <p className="text-sm text-gray-600 mb-4">
                          Please use the reference below when making your transfer
                        </p>
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <p className="text-sm text-gray-500">Reference</p>
                          <p className="text-lg font-bold text-[#14B8A7]">{paymentData.bankReference as string}</p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-gray-900 mb-3">Bank Account</h4>
                        <dl className="space-y-2 text-sm">
                          {paymentData.bankDetails && typeof paymentData.bankDetails === 'object' && (
                            <>
                              {'bankName' in paymentData.bankDetails && paymentData.bankDetails.bankName && (
                                <div className="flex justify-between">
                                  <span className="text-gray-500">Bank</span>
                                  <span className="font-medium">{paymentData.bankDetails.bankName as string}</span>
                                </div>
                              )}
                              {'accountName' in paymentData.bankDetails && paymentData.bankDetails.accountName && (
                                <div className="flex justify-between">
                                  <span className="text-gray-500">Account Name</span>
                                  <span className="font-medium">{paymentData.bankDetails.accountName as string}</span>
                                </div>
                              )}
                              {'accountNumber' in paymentData.bankDetails && paymentData.bankDetails.accountNumber && (
                                <div className="flex justify-between">
                                  <span className="text-gray-500">Account Number</span>
                                  <span className="font-medium">{paymentData.bankDetails.accountNumber as string}</span>
                                </div>
                              )}
                              {'routingNumber' in paymentData.bankDetails && paymentData.bankDetails.routingNumber && (
                                <div className="flex justify-between">
                                  <span className="text-gray-500">Routing/SWIFT</span>
                                  <span className="font-medium">{paymentData.bankDetails.routingNumber as string}</span>
                                </div>
                              )}
                            </>
                          )}
                        </dl>
                      </div>

                      {(() => {
                        const bankDetails = paymentData.bankDetails;
                        if (bankDetails && typeof bankDetails === 'object' && 'instructions' in bankDetails && bankDetails.instructions) {
                          return (
                            <div className="bg-yellow-50 rounded-lg p-4 mb-4">
                              <p className="text-sm text-yellow-800">
                                {bankDetails.instructions as string}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      })()}

                      <div className="text-center">
                        <p className="text-sm text-gray-500 mb-4">
                          Amount to transfer: <span className="font-bold">{formatMoney(amount)}</span>
                        </p>
                        <button
                          onClick={handleClose}
                          className="px-6 py-2 bg-[#14B8A7] text-white font-semibold rounded-lg hover:bg-[#0D9485] transition-colors"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 rounded-b-2xl">
              <p className="text-xs text-gray-500 text-center">
                Secure payment powered by Stripe • Your information is encrypted and secure
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
