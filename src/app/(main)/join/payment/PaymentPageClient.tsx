"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import {
  Heart,
  CreditCard,
  Users,
  Check,
  AlertCircle,
  Shield,
  Loader2,
} from "lucide-react";
import { MemberForm, MemberFormData } from "./MemberForm";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";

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
  byPackage: Record<string, number>;
}

interface PaymentPageClientProps {
  pkg: AmbassadorPackage;
  allPackages: AmbassadorPackage[];
  pool: Pool;
  stripePublicKey: string | null;
}

function formatPrice(cents: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

// Pay It Forward selection type
interface PayItForwardSelection {
  packageId: string;
  packageName: string;
  price: number;
  quantity: number;
}

function PaymentForm({
  clientSecret,
  totalAmount,
  currency,
  onPaymentSuccess,
}: {
  clientSecret: string;
  totalAmount: number;
  currency: string;
  onPaymentSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setError(null);

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/join/confirmation`,
      },
    });

    if (submitError) {
      setError(submitError.message || "Payment failed");
      setProcessing(false);
    }
    // If successful, will redirect to return_url
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-[#14B8A7] text-white py-4 rounded-xl font-semibold text-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Pay {formatPrice(totalAmount, currency)}
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <Shield className="w-4 h-4" />
        <span>Secure payment powered by Stripe</span>
      </div>
    </form>
  );
}

export default function PaymentPageClient({
  pkg,
  allPackages,
  pool,
  stripePublicKey,
}: PaymentPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [members, setMembers] = useState<MemberFormData[]>([]);
  const [payItForwardSelections, setPayItForwardSelections] = useState<PayItForwardSelection[]>([]);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"details" | "payment">("details");

  // Initialize members based on package
  useEffect(() => {
    const initialMembers: MemberFormData[] = [];
    for (let i = 0; i < pkg.adults; i++) {
      initialMembers.push({
        firstName: "",
        lastName: "",
        email: "",
        dateOfBirth: "",
        country: "",
        photoPath: null,
        photoPreview: null,
      });
    }
    for (let i = 0; i < pkg.children; i++) {
      initialMembers.push({
        firstName: "",
        lastName: "",
        email: "",
        dateOfBirth: "",
        country: "",
        photoPath: null,
        photoPreview: null,
      });
    }
    setMembers(initialMembers);
  }, [pkg]);

  const totalMembers = pkg.adults + pkg.children + (pkg.maxChildren || 0);
  const canAddChildren = pkg.maxChildren !== null && members.length < totalMembers;

  const handleMemberChange = (index: number, data: MemberFormData) => {
    const updated = [...members];
    updated[index] = data;
    setMembers(updated);
  };

  const handleAddChild = () => {
    if (canAddChildren) {
      setMembers([
        ...members,
        {
          firstName: "",
          lastName: "",
          email: "",
          dateOfBirth: "",
          country: "",
          photoPath: null,
          photoPreview: null,
        },
      ]);
    }
  };

  const handleRemoveMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  // Calculate Pay It Forward total
  const payItForwardAmount = payItForwardSelections.reduce(
    (sum, sel) => sum + sel.price * sel.quantity,
    0
  );
  const totalAmount = pkg.price + payItForwardAmount;

  // Add/remove Pay It Forward package
  const handleAddPayItForward = (selectedPkg: AmbassadorPackage) => {
    const existing = payItForwardSelections.find((s) => s.packageId === selectedPkg.id);
    if (existing) {
      // Increment quantity
      setPayItForwardSelections(
        payItForwardSelections.map((s) =>
          s.packageId === selectedPkg.id ? { ...s, quantity: s.quantity + 1 } : s
        )
      );
    } else {
      // Add new selection
      setPayItForwardSelections([
        ...payItForwardSelections,
        {
          packageId: selectedPkg.id,
          packageName: selectedPkg.name,
          price: selectedPkg.price,
          quantity: 1,
        },
      ]);
    }
  };

  const handleRemovePayItForward = (packageId: string) => {
    const existing = payItForwardSelections.find((s) => s.packageId === packageId);
    if (existing && existing.quantity > 1) {
      // Decrement quantity
      setPayItForwardSelections(
        payItForwardSelections.map((s) =>
          s.packageId === packageId ? { ...s, quantity: s.quantity - 1 } : s
        )
      );
    } else {
      // Remove entirely
      setPayItForwardSelections(payItForwardSelections.filter((s) => s.packageId !== packageId));
    }
  };

  const clearPayItForward = () => {
    setPayItForwardSelections([]);
  };

  const validateMembers = (): boolean => {
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      if (!m.firstName || !m.lastName || !m.email || !m.dateOfBirth || !m.country || !m.photoPath) {
        setError(`Please complete all fields for ${i < pkg.adults ? "Adult" : "Child"} ${i + 1}`);
        return false;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(m.email)) {
        setError(`Invalid email for ${i < pkg.adults ? "Adult" : "Child"} ${i + 1}`);
        return false;
      }

      // Validate age based on package restrictions
      const age = calculateAge(m.dateOfBirth);
      if (age === null) {
        setError(`Invalid date of birth for ${i < pkg.adults ? "Adult" : "Child"} ${i + 1}`);
        return false;
      }

      // For adults (first pkg.adults members)
      if (i < pkg.adults) {
        if (pkg.minAge !== null && age < pkg.minAge) {
          setError(`Adult ${i + 1} must be at least ${pkg.minAge} years old`);
          return false;
        }
        if (pkg.maxAge !== null && age > pkg.maxAge) {
          setError(`Adult ${i + 1} must be ${pkg.maxAge} years or younger`);
          return false;
        }
      }
    }

    // Check for duplicate emails
    const emails = members.map((m) => m.email.toLowerCase());
    const uniqueEmails = new Set(emails);
    if (emails.length !== uniqueEmails.size) {
      setError("Each member must have a unique email address");
      return false;
    }

    return true;
  };

  const handleContinueToPayment = async () => {
    setError(null);

    if (!validateMembers()) {
      return;
    }

    setLoading(true);

    try {
      // Create registration and get payment intent
      const response = await fetch("/api/ambassador/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          members: members.map((m) => ({
            firstName: m.firstName,
            lastName: m.lastName,
            email: m.email,
            dateOfBirth: m.dateOfBirth,
            country: m.country,
            photoPath: m.photoPath,
          })),
          payItForwardSelections: payItForwardSelections.map((s) => ({
            packageId: s.packageId,
            quantity: s.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create registration");
      }

      // Handle free registrations ($0 balance) - bypass payment
      if (data.isFree) {
        // Redirect directly to confirmation page
        router.push(`/join/confirmation?order=${data.orderNumber}`);
        return;
      }

      setClientSecret(data.clientSecret);
      setStep("payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!stripePublicKey) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Unavailable</h2>
          <p className="text-gray-600">Stripe payments are not currently configured.</p>
        </div>
      </div>
    );
  }

  const stripePromise = loadStripe(stripePublicKey);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Progress Steps */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step === "details"
                    ? "bg-[#14B8A7] text-white"
                    : "bg-green-500 text-white"
                }`}
              >
                {step === "payment" ? <Check className="w-5 h-5" /> : "1"}
              </div>
              <span className="font-medium text-gray-900">Details</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-300" />
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step === "payment"
                    ? "bg-[#14B8A7] text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                2
              </div>
              <span className="font-medium text-gray-900">Payment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === "details" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Enter Member Details
                </h1>
                <p className="text-gray-600 mb-6">
                  Please provide information for each person in your registration.
                </p>

                {/* Member Forms */}
                {members.map((member, index) => (
                  <MemberForm
                    key={index}
                    index={index}
                    memberType={index < pkg.adults ? "adult" : "child"}
                    data={member}
                    onChange={(data) => handleMemberChange(index, data)}
                    onRemove={() => handleRemoveMember(index)}
                    canRemove={index >= pkg.adults + pkg.children && members.length > pkg.adults + pkg.children}
                    minAge={index < pkg.adults ? pkg.minAge : null}
                    maxAge={index < pkg.adults ? pkg.maxAge : null}
                  />
                ))}

                {/* Add Child Button */}
                {canAddChildren && (
                  <button
                    type="button"
                    onClick={handleAddChild}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-[#14B8A7] hover:text-[#14B8A7] transition-colors flex items-center justify-center gap-2 mb-6"
                  >
                    <Users className="w-5 h-5" />
                    Add Child ({pkg.maxChildren! - (members.length - pkg.adults - pkg.children)} remaining)
                  </button>
                )}

                {/* Pay It Forward Section */}
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-6 mb-6">
                  <div className="flex items-start gap-3">
                    <Heart className="w-6 h-6 text-pink-500 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Pay It Forward
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Sponsor a membership package for someone in need. Your contribution helps others join our community.
                      </p>

                      {/* Package Selection */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {allPackages.map((pifPackage) => {
                          const available = pool.byPackage[pifPackage.id] || 0;
                          const selection = payItForwardSelections.find((s) => s.packageId === pifPackage.id);
                          const qty = selection?.quantity || 0;

                          return (
                            <div
                              key={pifPackage.id}
                              className={`bg-white rounded-lg border p-4 transition-colors ${
                                qty > 0 ? "border-pink-400 ring-2 ring-pink-400" : "border-gray-200 hover:border-pink-300"
                              }`}
                            >
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <p className="font-medium text-gray-900">{pifPackage.name}</p>
                                  <p className="text-sm text-gray-500">{formatPrice(pifPackage.price, pifPackage.currency)}</p>
                                </div>
                                {available > 0 && (
                                  <span className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded-full">
                                    {available} in pool
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Add sponsorship</span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePayItForward(pifPackage.id)}
                                    disabled={qty === 0}
                                    className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                                  >
                                    −
                                  </button>
                                  <span className="w-8 text-center font-semibold text-gray-900">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleAddPayItForward(pifPackage)}
                                    className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 hover:bg-pink-200 flex items-center justify-center transition-colors"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Selected Summary */}
                      {payItForwardSelections.length > 0 && (
                        <div className="bg-white rounded-lg p-4 mb-3">
                          <div className="flex justify-between items-center mb-3">
                            <span className="font-medium text-gray-900">Your sponsorship:</span>
                            <button
                              type="button"
                              onClick={clearPayItForward}
                              className="text-sm text-gray-500 hover:text-red-500 transition-colors"
                            >
                              Clear all
                            </button>
                          </div>
                          {payItForwardSelections.map((sel) => (
                            <div key={sel.packageId} className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">
                              {sel.quantity}x {sel.packageName}
                            </span>
                            <span className="font-medium text-gray-900">{formatPrice(sel.price * sel.quantity, pkg.currency)}</span>
                          </div>
                          ))}
                          <div className="border-t mt-3 pt-3 flex justify-between">
                            <span className="font-semibold text-gray-900">Total sponsorship</span>
                            <span className="font-bold text-pink-600">{formatPrice(payItForwardAmount, pkg.currency)}</span>
                          </div>
                        </div>
                      )}

                      {pool.available > 0 && (
                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="text-pink-500">💝</span>
                          <span><strong className="text-pink-600">{pool.available}</strong> Pay It Forward spots currently available for those in need</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg mb-6">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Continue Button */}
                <button
                  onClick={handleContinueToPayment}
                  disabled={loading}
                  className="w-full bg-[#14B8A7] text-white py-4 rounded-xl font-semibold text-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Continue to Payment"
                  )}
                </button>
              </motion.div>
            )}

            {step === "payment" && clientSecret && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Complete Your Registration
                </h1>
                <p className="text-gray-600 mb-6">
                  Review your order and complete payment to become a Peace Ambassador.
                </p>

                {/* Order Summary */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

                  {/* Package */}
                  <div className="flex justify-between items-start mb-4 pb-4 border-b">
                    <div>
                      <p className="font-medium text-gray-900">{pkg.name}</p>
                      <p className="text-sm text-gray-500">
                        {members.length} member{members.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <p className="font-semibold">{formatPrice(pkg.price, pkg.currency)}</p>
                  </div>

                  {/* Pay It Forward Summary */}
                  {payItForwardSelections.length > 0 && (
                    <div className="mb-4 pb-4 border-b">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-pink-600">Pay It Forward</span>
                        <button
                          type="button"
                          onClick={() => setStep("details")}
                          className="text-xs text-gray-500 hover:text-gray-700"
                        >
                          Edit
                        </button>
                      </div>
                      {payItForwardSelections.map((sel) => (
                        <div key={sel.packageId} className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">
                            {sel.quantity}x {sel.packageName}
                          </span>
                          <span className="font-medium">{formatPrice(sel.price * sel.quantity, pkg.currency)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-semibold mt-2 pt-2 border-t border-pink-100">
                        <span>Sponsorship total</span>
                        <span className="text-pink-600">{formatPrice(payItForwardAmount, pkg.currency)}</span>
                      </div>
                    </div>
                  )}

                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-gray-900">Total</p>
                    <p className="text-xl font-bold text-[#14B8A7]">
                      {formatPrice(totalAmount, pkg.currency)}
                    </p>
                  </div>
                </div>

                {/* Payment Form */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <Elements
                    stripe={stripePromise}
                    options={{
                      clientSecret,
                      appearance: {
                        theme: "stripe",
                      },
                    }}
                  >
                    <PaymentForm
                      clientSecret={clientSecret}
                      totalAmount={totalAmount}
                      currency={pkg.currency}
                      onPaymentSuccess={() => router.push("/join/confirmation")}
                    />
                  </Elements>
                </div>

                {/* Back Button */}
                <button
                  onClick={() => setStep("details")}
                  className="mt-4 text-gray-600 hover:text-gray-900 text-sm"
                >
                  ← Back to Details
                </button>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-4">
              <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

              {/* Package */}
              <div className="flex justify-between items-start mb-4 pb-4 border-b">
                <div>
                  <p className="font-medium text-gray-900">{pkg.name}</p>
                  <p className="text-sm text-gray-500">
                    {pkg.adults} Adult{pkg.adults !== 1 ? "s" : ""}
                    {pkg.children > 0 && `, ${pkg.children}+ Children`}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(pkg.price, pkg.currency)}</p>
              </div>

              {/* Members Added */}
              <div className="mb-4 pb-4 border-b">
                <p className="text-sm text-gray-600 mb-2">Members</p>
                {members.map((member, index) => (
                  <div key={index} className="text-sm text-gray-900">
                    {index + 1}. {member.firstName || member.lastName
                      ? `${member.firstName} ${member.lastName}`.trim()
                      : `Unnamed ${index < pkg.adults ? "Adult" : "Child"}`}
                  </div>
                ))}
              </div>

              {/* Pay It Forward */}
              {payItForwardSelections.length > 0 && (
                <div className="mb-4 pb-4 border-b">
                  <p className="font-medium text-gray-900 mb-2">Pay It Forward</p>
                  {payItForwardSelections.map((sel) => (
                    <div key={sel.packageId} className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">
                        {sel.quantity}x {sel.packageName}
                      </span>
                      <span className="font-medium">{formatPrice(sel.price * sel.quantity, pkg.currency)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between items-center">
                <p className="font-semibold text-gray-900">Total</p>
                <p className="text-xl font-bold text-[#14B8A7]">
                  {formatPrice(totalAmount, pkg.currency)}
                </p>
              </div>

              <p className="text-xs text-gray-500 mt-4 text-center">One-time payment</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}
