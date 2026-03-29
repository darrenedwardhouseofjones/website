"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import {
  Heart, CreditCard, Users, Check, AlertCircle, Shield, Loader2,
  Tag, ExternalLink,
} from "lucide-react";
import { MemberForm } from "./MemberForm";
import type { MemberFormData } from "./MemberForm";

interface AmbassadorPackage {
  id: string; name: string; slug: string; description: string | null;
  price: number; currency: string; adults: number; children: number;
  maxChildren: number | null; minAge: number | null; maxAge: number | null;
  color: string | null; sortOrder: number;
}

interface Pool {
  available: number; reserved: number; total: number;
  byPackage: Record<string, number>;
}

export interface HardshipData {
  id: string; firstName: string; lastName: string; email: string;
  dateOfBirth: string; country: string; packageName: string;
  promoCode?: string;
}

interface PaymentPageClientProps {
  pkg: AmbassadorPackage;
  allPackages: AmbassadorPackage[];
  pool: Pool;
  stripePublicKey: string | null;
  hardship?: HardshipData | null;
}

function formatPrice(cents: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency,
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(cents / 100);
}

interface PayItForwardSelection {
  packageId: string; packageName: string; price: number; quantity: number;
}

function PaymentForm({ totalAmount, currency }: { totalAmount: number; currency: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError(null);
    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/join/confirmation` },
    });
    if (submitError) {
      setError(submitError.message || "Payment failed");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="w-5 h-5" /><span>{error}</span>
        </div>
      )}
      <button type="submit" disabled={!stripe || processing}
        className="w-full bg-[#14B8A7] text-white py-4 rounded-xl font-semibold text-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
        {processing ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : <><CreditCard className="w-5 h-5" /> Pay {formatPrice(totalAmount, currency)}</>}
      </button>
      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <Shield className="w-4 h-4" /><span>Secure payment powered by Stripe</span>
      </div>
    </form>
  );
}

function PromoCodeInput({ packageId, memberEmail, memberFirstName, memberLastName, onDiscountApplied }: {
  packageId: string; memberEmail: string; memberFirstName: string; memberLastName: string;
  onDiscountApplied: (discount: { amount: number; description: string; code: string } | null) => void;
}) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<{ amount: number; description: string; code: string } | null>(null);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true); setError(null);
    try {
      const response = await fetch("/api/promo-codes/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), packageId, memberEmail, memberFirstName, memberLastName }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Invalid promo code");
        setApplied(null); onDiscountApplied(null); return;
      }
      const result = { amount: data.discountAmount, description: data.description, code: data.code || code.trim() };
      setApplied(result); onDiscountApplied(result);
    } catch { setError("Failed to validate promo code"); onDiscountApplied(null); }
    finally { setLoading(false); }
  };

  return (
    <div className="mb-4">
      <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2"><Tag className="w-4 h-4 text-[#14B8A7]" /> Promo Code</h4>
      <div className="flex gap-2">
        <input type="text" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(null); }}
          placeholder="Enter promo code" disabled={!!applied}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#14B8A7] uppercase" />
        {applied ? (
          <button type="button" onClick={() => { setCode(""); setApplied(null); onDiscountApplied(null); }}
            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">Remove</button>
        ) : (
          <button type="button" onClick={handleApply} disabled={loading || !code.trim()}
            className="px-4 py-2 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}</button>
        )}
      </div>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
      {applied && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-green-600" /><span className="text-sm text-green-700">{applied.description}</span>
        </div>
      )}
    </div>
  );
}

export default function PaymentPageClient({ pkg, allPackages, pool, stripePublicKey, hardship }: PaymentPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [members, setMembers] = useState<MemberFormData[]>([]);
  const [payItForwardSelections, setPayItForwardSelections] = useState<PayItForwardSelection[]>([]);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"details" | "payment">("details");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState<{ amount: number; description: string; code: string } | null>(null);

  // Initialize members - pre-fill if hardship
  useEffect(() => {
    if (hardship) {
      setMembers([{
        firstName: hardship.firstName, lastName: hardship.lastName,
        email: hardship.email, dateOfBirth: hardship.dateOfBirth,
        country: hardship.country, photoPath: null, photoPreview: null,
      }]);
    } else {
      const initial: MemberFormData[] = [];
      for (let i = 0; i < pkg.adults + pkg.children; i++) {
        initial.push({ firstName: "", lastName: "", email: "", dateOfBirth: "", country: "", photoPath: null, photoPreview: null });
      }
      setMembers(initial);
    }
  }, [pkg, hardship]);

  // Auto-apply hardship promo code
  useEffect(() => {
    if (hardship?.promoCode && members[0]?.email) {
      fetch("/api/promo-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: hardship.promoCode,
          packageId: pkg.id,
          memberEmail: members[0].email,
          memberFirstName: members[0].firstName,
          memberLastName: members[0].lastName,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.valid) {
            setPromoDiscount({
              amount: data.discountAmount,
              description: data.description,
              code: hardship.promoCode!,
            });
          }
        })
        .catch(() => {});
    }
  }, [hardship?.promoCode, pkg.id, members]);

  const canAddChildren = !hardship && pkg.maxChildren !== null && members.length < pkg.adults + (pkg.maxChildren || 0);

  const handleMemberChange = (index: number, data: MemberFormData) => {
    const updated = [...members]; updated[index] = data; setMembers(updated);
  };

  const payItForwardAmount = payItForwardSelections.reduce((sum, sel) => sum + sel.price * sel.quantity, 0);
  const discountAmount = promoDiscount?.amount || 0;
  const totalAmount = Math.max(0, pkg.price + payItForwardAmount - discountAmount);

  const handleAddPayItForward = (selectedPkg: AmbassadorPackage) => {
    const existing = payItForwardSelections.find((s) => s.packageId === selectedPkg.id);
    if (existing) {
      setPayItForwardSelections(payItForwardSelections.map((s) => s.packageId === selectedPkg.id ? { ...s, quantity: s.quantity + 1 } : s));
    } else {
      setPayItForwardSelections([...payItForwardSelections, { packageId: selectedPkg.id, packageName: selectedPkg.name, price: selectedPkg.price, quantity: 1 }]);
    }
  };

  const handleRemovePayItForward = (pId: string) => {
    const existing = payItForwardSelections.find((s) => s.packageId === pId);
    if (existing && existing.quantity > 1) {
      setPayItForwardSelections(payItForwardSelections.map((s) => s.packageId === pId ? { ...s, quantity: s.quantity - 1 } : s));
    } else {
      setPayItForwardSelections(payItForwardSelections.filter((s) => s.packageId !== pId));
    }
  };

  const validateMembers = (): boolean => {
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      if (!m.firstName || !m.lastName || !m.email || !m.dateOfBirth || !m.country || !m.photoPath) {
        setError("Please complete all fields including photo upload"); return false;
      }
    }
    const emails = members.map((m) => m.email.toLowerCase());
    if (new Set(emails).size !== emails.length) {
      setError("Each member must have a unique email address"); return false;
    }
    return true;
  };

  const handleContinueToPayment = async () => {
    setError(null);
    if (!validateMembers()) return;
    if (!acceptedTerms) { setError("You must accept the Terms & Conditions"); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/ambassador/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          members: members.map((m) => ({ firstName: m.firstName, lastName: m.lastName, email: m.email, dateOfBirth: m.dateOfBirth, country: m.country, photoPath: m.photoPath, phone: m.phone })),
          payItForwardSelections: payItForwardSelections.map((s) => ({ packageId: s.packageId, quantity: s.quantity })),
          promoCode: promoDiscount?.code || undefined,
          hardshipId: hardship?.id || searchParams.get("hs_id") || undefined,
          acceptedTerms: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create registration");
      if (data.isFree) { router.push(`/join/confirmation?order=${data.orderNumber}`); return; }
      setClientSecret(data.clientSecret); setStep("payment");
    } catch (err) { setError(err instanceof Error ? err.message : "An error occurred"); }
    finally { setLoading(false); }
  };

  const handleFreeRegistration = async () => {
    setError(null); setLoading(true);
    try {
      const response = await fetch("/api/ambassador/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          members: members.map((m) => ({ firstName: m.firstName, lastName: m.lastName, email: m.email, dateOfBirth: m.dateOfBirth, country: m.country, photoPath: m.photoPath })),
          promoCode: promoDiscount?.code || undefined,
          hardshipId: hardship?.id || searchParams.get("hs_id") || undefined,
          acceptedTerms: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create registration");
      router.push(`/join/confirmation?order=${data.orderNumber}`);
    } catch (err) { setError(err instanceof Error ? err.message : "An error occurred"); }
    finally { setLoading(false); }
  };

  const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Progress Steps */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === "details" ? "bg-[#14B8A7] text-white" : "bg-green-500 text-white"}`}>
                {step === "payment" ? <Check className="w-5 h-5" /> : "1"}
              </div>
              <span className="font-medium text-gray-900">Details</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-300" />
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === "payment" ? "bg-[#14B8A7] text-white" : "bg-gray-200 text-gray-600"}`}>2</div>
              <span className="font-medium text-gray-900">Payment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {step === "details" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{hardship ? "Complete Your Details" : "Enter Member Details"}</h1>
                <p className="text-gray-600 mb-6">
                  {hardship ? "Your information has been pre-filled. Please upload your photo and add your phone number." : "Please provide information for each person in your registration."}
                </p>

                {/* Hardship banner */}
                {hardship && (
                  <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6">
                    <p className="text-sm text-teal-800"><strong>Hardship Grant:</strong> Your {hardship.packageName} membership is sponsored. Upload your photo and continue.</p>
                  </div>
                )}

                {/* Member Forms */}
                {members.map((member, index) => (
                  <MemberForm key={index} index={index} memberType={index < pkg.adults ? "adult" : "child"}
                    data={member} onChange={(data) => handleMemberChange(index, data)}
                    onRemove={() => setMembers(members.filter((_, i) => i !== index))}
                    canRemove={!hardship && index >= pkg.adults + pkg.children && members.length > pkg.adults + pkg.children}
                    minAge={index < pkg.adults ? pkg.minAge : null} maxAge={index < pkg.adults ? pkg.maxAge : null}
                    lockedFields={hardship ? { firstName: true, lastName: true, email: true, dateOfBirth: true, country: true } : undefined}
                  />
                ))}

                {/* Add Child */}
                {canAddChildren && (
                  <button type="button" onClick={() => setMembers([...members, { firstName: "", lastName: "", email: "", dateOfBirth: "", country: "", photoPath: null, photoPreview: null }])}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-[#14B8A7] hover:text-[#14B8A7] transition-colors flex items-center justify-center gap-2 mb-6">
                    <Users className="w-5 h-5" /> Add Child
                  </button>
                )}

                {/* Pay It Forward (not for hardship) */}
                {!hardship && (
                  <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-6 mb-6">
                    <div className="flex items-start gap-3">
                      <Heart className="w-6 h-6 text-pink-500 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">Pay It Forward</h3>
                        <p className="text-sm text-gray-600 mb-4">Sponsor a membership for someone in need.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                          {allPackages.map((pifPkg) => {
                            const available = pool.byPackage[pifPkg.id] || 0;
                            const sel = payItForwardSelections.find((s) => s.packageId === pifPkg.id);
                            const qty = sel?.quantity || 0;
                            return (
                              <div key={pifPkg.id} className={`bg-white rounded-lg border p-4 transition-colors ${qty > 0 ? "border-pink-400 ring-2 ring-pink-400" : "border-gray-200 hover:border-pink-300"}`}>
                                <div className="flex justify-between items-start mb-3">
                                  <div><p className="font-medium text-gray-900">{pifPkg.name}</p><p className="text-sm text-gray-500">{formatPrice(pifPkg.price, pifPkg.currency)}</p></div>
                                  {available > 0 && <span className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded-full">{available} in pool</span>}
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-500">Add sponsorship</span>
                                  <div className="flex items-center gap-2">
                                    <button type="button" onClick={() => handleRemovePayItForward(pifPkg.id)} disabled={qty === 0} className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 flex items-center justify-center">-</button>
                                    <span className="w-8 text-center font-semibold text-gray-900">{qty}</span>
                                    <button type="button" onClick={() => handleAddPayItForward(pifPkg)} className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 hover:bg-pink-200 flex items-center justify-center">+</button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* T&Cs Checkbox */}
                <div className="mb-6">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-gray-300 text-[#14B8A7] focus:ring-[#14B8A7]" />
                    <span className="text-sm text-gray-700">
                      I agree to the{" "}
                      <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#14B8A7] hover:underline inline-flex items-center gap-1">
                        Terms & Conditions <ExternalLink className="w-3 h-3" />
                      </a>{" "}
                      and{" "}
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#14B8A7] hover:underline inline-flex items-center gap-1">
                        Privacy Policy <ExternalLink className="w-3 h-3" />
                      </a>
                    </span>
                  </label>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg mb-6">
                    <AlertCircle className="w-5 h-5" /><span>{error}</span>
                  </div>
                )}

                <button onClick={handleContinueToPayment} disabled={loading || !acceptedTerms}
                  className="w-full bg-[#14B8A7] text-white py-4 rounded-xl font-semibold text-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : "Continue to Payment"}
                </button>
              </motion.div>
            )}

            {step === "payment" && clientSecret && stripePromise && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Registration</h1>
                <p className="text-gray-600 mb-6">Review your order and complete payment.</p>

                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
                  <div className="flex justify-between items-start mb-4 pb-4 border-b">
                    <div><p className="font-medium text-gray-900">{pkg.name}</p><p className="text-sm text-gray-500">{members.length} member{members.length !== 1 ? "s" : ""}</p></div>
                    <p className="font-semibold">{formatPrice(pkg.price, pkg.currency)}</p>
                  </div>

                  {members[0] && (
                    <PromoCodeInput packageId={pkg.id} memberEmail={members[0].email}
                      memberFirstName={members[0].firstName} memberLastName={members[0].lastName}
                      onDiscountApplied={setPromoDiscount} />
                  )}

                  {promoDiscount && (
                    <div className="flex justify-between items-center mb-4 pb-4 border-b text-green-600">
                      <span className="font-medium">Discount</span>
                      <span className="font-semibold">-{formatPrice(promoDiscount.amount, pkg.currency)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-gray-900">Total</p>
                    <p className="text-xl font-bold text-[#14B8A7]">{formatPrice(totalAmount, pkg.currency)}</p>
                  </div>
                </div>

                {totalAmount === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="text-center mb-6">
                      <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-lg font-semibold text-gray-900">No payment required</p>
                      <p className="text-gray-600">Your promo code covers the full amount.</p>
                    </div>
                    <button onClick={handleFreeRegistration} disabled={loading}
                      className="w-full bg-[#14B8A7] text-white py-4 rounded-xl font-semibold text-lg hover:bg-[#0D9485] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                      {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : "Complete Registration"}
                    </button>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe" } }}>
                      <PaymentForm totalAmount={totalAmount} currency={pkg.currency} />
                    </Elements>
                  </div>
                )}

                <button onClick={() => setStep("details")} className="mt-4 text-gray-600 hover:text-gray-900 text-sm">Back to Details</button>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-4">
              <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
              <div className="flex justify-between items-start mb-4 pb-4 border-b">
                <div><p className="font-medium text-gray-900">{pkg.name}</p><p className="text-sm text-gray-500">{pkg.adults} Adult{pkg.adults !== 1 ? "s" : ""}{pkg.children > 0 ? `, ${pkg.children}+ Children` : ""}</p></div>
                <p className="font-semibold">{formatPrice(pkg.price, pkg.currency)}</p>
              </div>
              <div className="mb-4 pb-4 border-b">
                <p className="text-sm text-gray-600 mb-2">Members</p>
                {members.map((member, index) => (
                  <div key={index} className="text-sm text-gray-900">{index + 1}. {member.firstName || member.lastName ? `${member.firstName} ${member.lastName}`.trim() : "Unnamed"}</div>
                ))}
              </div>
              {payItForwardSelections.length > 0 && (
                <div className="mb-4 pb-4 border-b">
                  <p className="font-medium text-gray-900 mb-2">Pay It Forward</p>
                  {payItForwardSelections.map((sel) => (
                    <div key={sel.packageId} className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{sel.quantity}x {sel.packageName}</span>
                      <span className="font-medium">{formatPrice(sel.price * sel.quantity, pkg.currency)}</span>
                    </div>
                  ))}
                </div>
              )}
              {promoDiscount && (
                <div className="mb-4 pb-4 border-b">
                  <p className="font-medium text-green-600 mb-2">Discount</p>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{promoDiscount.description}</span>
                    <span className="font-medium text-green-600">-{formatPrice(promoDiscount.amount, pkg.currency)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center">
                <p className="font-semibold text-gray-900">Total</p>
                <p className="text-xl font-bold text-[#14B8A7]">{formatPrice(totalAmount, pkg.currency)}</p>
              </div>
              <p className="text-xs text-gray-500 mt-4 text-center">One-time payment</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
