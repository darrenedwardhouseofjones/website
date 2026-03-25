"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  CreditCardIcon,
  GlobeAltIcon,
  BanknotesIcon,
  EnvelopeIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

interface PaymentSettings {
  id: string;
  // Stripe
  stripeEnabled: boolean;
  stripeTestMode: boolean;
  stripePublishableKey: string | null;
  stripeSecretKey: string | null;
  stripeWebhookSecret: string | null;
  // PayPal
  paypalEnabled: boolean;
  paypalTestMode: boolean;
  paypalClientId: string | null;
  paypalClientSecret: string | null;
  // Bank Transfer
  bankTransferEnabled: boolean;
  bankCountry: string | null;
  bankName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankRoutingNumber: string | null;
  bankInstructions: string | null;
  // General
  defaultCurrency: string;
  minDonationAmount: number;
  suggestedAmounts: string;
  // Receipts
  sendReceiptEmails: boolean;
  receiptFromName: string | null;
  receiptFromEmail: string | null;
}

export default function DonationSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"stripe" | "paypal" | "bank" | "general">("stripe");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/admin/donations/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/donations/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          suggestedAmounts: settings.suggestedAmounts,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
        alert("Settings saved successfully!");
      } else {
        alert("Failed to save settings");
      }
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (key: keyof PaymentSettings, value: unknown) => {
    setSettings((prev) => prev ? { ...prev, [key]: value } : prev);
  };

  const toggleSecret = (key: string) => {
    setShowSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Failed to load settings</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/admin/donations"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Settings</h1>
          <p className="text-gray-500">Configure payment methods and donation options</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { id: "stripe", label: "Stripe", icon: CreditCardIcon },
          { id: "paypal", label: "PayPal", icon: GlobeAltIcon },
          { id: "bank", label: "Bank Transfer", icon: BanknotesIcon },
          { id: "general", label: "General", icon: EnvelopeIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-[#14B8A7] text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        {/* Stripe Tab */}
        {activeTab === "stripe" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Stripe Integration</h2>
                <p className="text-sm text-gray-500">Accept credit and debit card payments</p>
              </div>
              <label className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Enable</span>
                <button
                  onClick={() => updateSetting("stripeEnabled", !settings.stripeEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.stripeEnabled ? "bg-[#14B8A7]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      settings.stripeEnabled ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Test Mode</span>
              <button
                onClick={() => updateSetting("stripeTestMode", !settings.stripeTestMode)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings.stripeTestMode ? "bg-yellow-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.stripeTestMode ? "left-7" : "left-1"
                  }`}
                />
              </button>
              <span className={`text-xs px-2 py-1 rounded ${settings.stripeTestMode ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                {settings.stripeTestMode ? "Test Mode ON" : "Live Mode"}
              </span>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publishable Key
                </label>
                <input
                  type="text"
                  value={settings.stripePublishableKey || ""}
                  onChange={(e) => updateSetting("stripePublishableKey", e.target.value)}
                  placeholder="pk_test_..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secret Key
                </label>
                <div className="relative">
                  <input
                    type={showSecrets.stripeSecret ? "text" : "password"}
                    value={settings.stripeSecretKey || ""}
                    onChange={(e) => updateSetting("stripeSecretKey", e.target.value)}
                    placeholder="sk_test_..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("stripeSecret")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showSecrets.stripeSecret ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Webhook Secret
                </label>
                <div className="relative">
                  <input
                    type={showSecrets.stripeWebhook ? "text" : "password"}
                    value={settings.stripeWebhookSecret || ""}
                    onChange={(e) => updateSetting("stripeWebhookSecret", e.target.value)}
                    placeholder="whsec_..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("stripeWebhook")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showSecrets.stripeWebhook ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PayPal Tab */}
        {activeTab === "paypal" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">PayPal Integration</h2>
                <p className="text-sm text-gray-500">Accept PayPal payments</p>
              </div>
              <label className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Enable</span>
                <button
                  onClick={() => updateSetting("paypalEnabled", !settings.paypalEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.paypalEnabled ? "bg-[#14B8A7]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      settings.paypalEnabled ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Sandbox Mode</span>
              <button
                onClick={() => updateSetting("paypalTestMode", !settings.paypalTestMode)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings.paypalTestMode ? "bg-yellow-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.paypalTestMode ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client ID
                </label>
                <input
                  type="text"
                  value={settings.paypalClientId || ""}
                  onChange={(e) => updateSetting("paypalClientId", e.target.value)}
                  placeholder="PayPal Client ID"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Secret
                </label>
                <div className="relative">
                  <input
                    type={showSecrets.paypalSecret ? "text" : "password"}
                    value={settings.paypalClientSecret || ""}
                    onChange={(e) => updateSetting("paypalClientSecret", e.target.value)}
                    placeholder="PayPal Client Secret"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("paypalSecret")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showSecrets.paypalSecret ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bank Transfer Tab */}
        {activeTab === "bank" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Bank Transfer</h2>
                <p className="text-sm text-gray-500">Accept direct bank transfers (for same-country donors)</p>
              </div>
              <label className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Enable</span>
                <button
                  onClick={() => updateSetting("bankTransferEnabled", !settings.bankTransferEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.bankTransferEnabled ? "bg-[#14B8A7]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      settings.bankTransferEnabled ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Available For Country
                </label>
                <select
                  value={settings.bankCountry || "NZ"}
                  onChange={(e) => updateSetting("bankCountry", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                >
                  <option value="NZ">New Zealand</option>
                  <option value="AU">Australia</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="*">All Countries</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={settings.bankName || ""}
                  onChange={(e) => updateSetting("bankName", e.target.value)}
                  placeholder="e.g., ANZ Bank"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Name
                </label>
                <input
                  type="text"
                  value={settings.bankAccountName || ""}
                  onChange={(e) => updateSetting("bankAccountName", e.target.value)}
                  placeholder="e.g., New World Alliances Foundation"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={settings.bankAccountNumber || ""}
                    onChange={(e) => updateSetting("bankAccountNumber", e.target.value)}
                    placeholder="XX-XXXX-XXXXXXX-XX"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Routing/SWIFT
                  </label>
                  <input
                    type="text"
                    value={settings.bankRoutingNumber || ""}
                    onChange={(e) => updateSetting("bankRoutingNumber", e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instructions
                </label>
                <textarea
                  value={settings.bankInstructions || ""}
                  onChange={(e) => updateSetting("bankInstructions", e.target.value)}
                  placeholder="Additional instructions for donors..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* General Tab */}
        {activeTab === "general" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h2>
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Default Currency
                    </label>
                    <select
                      value={settings.defaultCurrency}
                      onChange={(e) => updateSetting("defaultCurrency", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="NZD">NZD ($)</option>
                      <option value="AUD">AUD ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Amount ($)
                    </label>
                    <input
                      type="number"
                      value={settings.minDonationAmount / 100}
                      onChange={(e) =>
                        updateSetting("minDonationAmount", Math.round(parseFloat(e.target.value) * 100))
                      }
                      min={1}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Suggested Amounts (comma-separated, in dollars)
                  </label>
                  <input
                    type="text"
                    value={settings.suggestedAmounts
                      .split(",")
                      .map((a) => parseInt(a) / 100)
                      .join(", ")}
                    onChange={(e) =>
                      updateSetting(
                        "suggestedAmounts",
                        e.target.value
                          .split(",")
                          .map((a) => Math.round(parseFloat(a.trim()) * 100))
                          .join(",")
                      )
                    }
                    placeholder="10, 25, 50, 100"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Receipts</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.sendReceiptEmails}
                    onChange={(e) => updateSetting("sendReceiptEmails", e.target.checked)}
                    className="w-4 h-4 text-[#14B8A7] border-gray-300 rounded focus:ring-[#14B8A7]"
                  />
                  <span className="text-sm text-gray-600">Send receipt emails to donors</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      From Name
                    </label>
                    <input
                      type="text"
                      value={settings.receiptFromName || ""}
                      onChange={(e) => updateSetting("receiptFromName", e.target.value)}
                      placeholder="New World Alliances"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      From Email
                    </label>
                    <input
                      type="email"
                      value={settings.receiptFromEmail || ""}
                      onChange={(e) => updateSetting("receiptFromEmail", e.target.value)}
                      placeholder="donations@newworldalliances.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Save Button */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end gap-3">
          <Link
            href="/admin/donations"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2 bg-[#14B8A7] text-white font-semibold rounded-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50"
          >
            {isSaving ? (
              "Saving..."
            ) : (
              <>
                <CheckCircleIcon className="w-4 h-4" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
