"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";

export default function PrivacyPage() {
  const [content, setContent] = useState<string | null>(null);
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/content-pages?type=privacy")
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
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

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Information We Collect</h2>
          <p>We collect the following personal information when you register as a Peace Ambassador:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Full name and email address</li>
            <li>Date of birth</li>
            <li>Country of residence</li>
            <li>Photograph (for ambassador ID card)</li>
            <li>Phone number (optional)</li>
            <li>Payment information (processed by Stripe, not stored on our servers)</li>
          </ul>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Process your membership registration</li>
            <li>Issue your Peace Ambassador ID</li>
            <li>Send you important updates about your membership</li>
            <li>Communicate program changes and new opportunities</li>
            <li>Improve our services and user experience</li>
          </ul>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Information Sharing</h2>
          <p>We do not sell, trade, or rent your personal information to third parties. We may share your information with:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Payment processors (Stripe) to complete transactions</li>
            <li>Email service providers to deliver communications</li>
            <li>Law enforcement when required by law</li>
          </ul>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Data Security</h2>
          <p>We implement appropriate technical and organizational measures to protect your personal data. This includes encryption, secure servers, and access controls. However, no method of transmission over the internet is 100% secure.</p>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Photos</h2>
          <p>Your photograph is used solely for your Peace Ambassador identification. We will not use your photo for marketing purposes without your explicit consent.</p>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Cookies</h2>
          <p>We use essential cookies to maintain your session and preferences. Analytics cookies may be used to understand how visitors interact with our website.</p>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data (subject to legal requirements)</li>
            <li>Opt out of marketing communications</li>
          </ul>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Data Retention</h2>
          <p>We retain your personal data for as long as your membership is active. Upon request, we will delete your data within 30 days, except where retention is required by law.</p>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Changes to This Policy</h2>
          <p>We may update this privacy policy from time to time. We will notify registered members of significant changes via email.</p>

          <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">10. Contact</h2>
          <p>For privacy-related inquiries, contact our Data Protection Officer at <a href="mailto:privacy@newworldalliances.org" className="text-[#14B8A7] hover:underline">privacy@newworldalliances.org</a>.</p>
        </div>
        )}
      </div>
    </main>
  );
}
