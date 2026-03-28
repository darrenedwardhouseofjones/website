"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";

export default function TermsPage() {
  const [content, setContent] = useState<string | null>(null);
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/content-pages?type=terms")
      .then((r) => r.json())
      .then((data) => {
        if (data.content) {
          setContent(data.content);
          setVersion(data.version);
        }
      })
      .catch(() => {});
  }, []);

  const sanitizedContent = content ? DOMPurify.sanitize(content) : null;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms & Conditions</h1>
        <p className="text-sm text-gray-500 mb-8">
          {version ? `Version: ${version}` : "Last updated: March 2026"}
        </p>

        {sanitizedContent ? (
          <div
            className="bg-white rounded-xl border border-gray-200 p-8 prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8 prose prose-gray max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
            <p>By accessing or using the New World Alliances website and services, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use our services.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. Membership</h2>
            <p>Membership as a Peace Ambassador is open to individuals worldwide. By registering, you confirm that all information provided is accurate and truthful. Members must be at least 18 years of age unless otherwise specified for child memberships.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Code of Conduct</h2>
            <p>As a Peace Ambassador, you agree to uphold the values of peace, unity, and mutual respect. You will not use your position or our platform to promote violence, discrimination, or illegal activities.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Intellectual Property</h2>
            <p>All content on this website, including text, images, logos, and designs, is the property of New World Alliances. You may not reproduce, distribute, or create derivative works without our written consent.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Payments</h2>
            <p>Payments are processed securely through Stripe. We do not store your credit card information. All transactions are subject to Stripe&apos;s terms of service.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Pay It Forward</h2>
            <p>Contributions to the Pay It Forward pool are voluntary donations that fund hardship grants. These contributions are non-refundable once processed.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Hardship Grants</h2>
            <p>Hardship grants are awarded at the discretion of New World Alliances administrators. Approval is subject to a dual-approval process and available funding.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Limitation of Liability</h2>
            <p>New World Alliances shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our services.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Changes to Terms</h2>
            <p>We may update these terms from time to time. Continued use after changes constitutes acceptance of the updated terms.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">10. Contact</h2>
            <p>For questions, contact <a href="mailto:support@newworldalliances.org" className="text-[#14B8A7] hover:underline">support@newworldalliances.org</a>.</p>
          </div>
        )}
      </div>
    </main>
  );
}
