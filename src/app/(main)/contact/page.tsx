"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
} from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useZodForm } from "@/hooks/useZodForm";
import { contactFormSchema, type ContactFormInput } from "@/lib/validations/schemas";

const initialFormData: ContactFormInput = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const { settings } = useSiteSettings();

  const {
    values: formData,
    errors,
    isSubmitting,
    submitStatus,
    handleChange,
    handleSubmit,
  } = useZodForm<ContactFormInput>({
    schema: contactFormSchema,
    initialValues: initialFormData,
    onSubmit: async (values) => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Failed to send message");
      }
    },
  });

  // Build full address
  const fullAddress = [
    settings?.contactAddress,
    settings?.contactCity,
    settings?.contactState,
    settings?.contactPostalCode,
    settings?.contactCountry,
  ].filter(Boolean).join(", ") || "Address not set";

  const contactInfo = [
    {
      icon: MapPin,
      title: "Our Location",
      details: fullAddress.split(", "),
    },
    {
      icon: Phone,
      title: "Phone Number",
      details: [settings?.contactPhone, settings?.contactPhoneSecondary].filter(Boolean) as string[],
    },
    {
      icon: Mail,
      title: "Email Address",
      details: settings?.contactEmail ? [settings.contactEmail] : ["Email not set"],
    },
    {
      icon: Clock,
      title: "Working Hours",
      details: [
        settings?.hoursMonday ? `Mon: ${settings.hoursMonday}` : null,
        settings?.hoursSaturday ? `Sat: ${settings.hoursSaturday}` : null,
      ].filter(Boolean) as string[],
    },
  ];

  const socialLinks = [
    { icon: Facebook, href: settings?.socialFacebook, label: "Facebook" },
    { icon: Twitter, href: settings?.socialTwitter, label: "Twitter" },
    { icon: Linkedin, href: settings?.socialLinkedIn, label: "LinkedIn" },
    { icon: Instagram, href: settings?.socialInstagram, label: "Instagram" },
    { icon: Youtube, href: settings?.socialYouTube, label: "YouTube" },
  ].filter(link => link.href);

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 bg-gradient-to-r from-[#14B8A7] to-[#0D9485] overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            Get In Touch
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto"
          >
            We&apos;d love to hear from you. Reach out to us with any questions,
            ideas, or partnership opportunities.
          </motion.p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info, index) => (
              <motion.div
                key={info.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
              >
                <div className="w-14 h-14 rounded-full bg-[#14B8A7]/10 flex items-center justify-center mb-4">
                  <info.icon className="w-7 h-7 text-[#14B8A7]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {info.title}
                </h3>
                {info.details.map((detail, i) => (
                  <p key={i} className="text-gray-600 text-sm">
                    {detail}
                  </p>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map Section */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Send Us a Message
              </h2>
              <p className="text-gray-600 mb-8">
                Fill out the form below and we&apos;ll get back to you as soon as possible.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent outline-none transition-all ${
                        errors.name ? "border-red-500 bg-red-50" : "border-gray-300"
                      }`}
                      placeholder="John Doe"
                    />
                    {errors.name && (
                      <p id="name-error" className="mt-1 text-sm text-red-600">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent outline-none transition-all ${
                        errors.email ? "border-red-500 bg-red-50" : "border-gray-300"
                      }`}
                      placeholder="john@example.com"
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone || ""}
                      onChange={handleChange}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent outline-none transition-all ${
                        errors.phone ? "border-red-500 bg-red-50" : "border-gray-300"
                      }`}
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && (
                      <p id="phone-error" className="mt-1 text-sm text-red-600">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                      Subject *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      aria-invalid={!!errors.subject}
                      aria-describedby={errors.subject ? "subject-error" : undefined}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent outline-none transition-all bg-white ${
                        errors.subject ? "border-red-500 bg-red-50" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="partnership">Partnership Opportunity</option>
                      <option value="volunteer">Volunteer Information</option>
                      <option value="donation">Donation Question</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && (
                      <p id="subject-error" className="mt-1 text-sm text-red-600">{errors.subject}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "message-error" : undefined}
                    rows={6}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#14B8A7] focus:border-transparent outline-none transition-all resize-none ${
                      errors.message ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="Tell us how we can help you..."
                  />
                  {errors.message && (
                    <p id="message-error" className="mt-1 text-sm text-red-600">{errors.message}</p>
                  )}
                </div>

                {submitStatus === "success" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg"
                  >
                    Thank you for your message! We&apos;ll get back to you soon.
                  </motion.div>
                )}

                {submitStatus === "error" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
                  >
                    Failed to send message. Please try again.
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full md:w-auto inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-white bg-[#14B8A7] hover:bg-[#0D9485] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </motion.div>

            {/* Map & Social */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {/* Map */}
              <div className="bg-gray-200 rounded-2xl h-80 lg:h-96 overflow-hidden relative">
                {settings?.mapLatitude && settings?.mapLongitude ? (
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${settings.mapLongitude - 0.01}%2C${settings.mapLatitude - 0.01}%2C${settings.mapLongitude + 0.01}%2C${settings.mapLatitude + 0.01}&layer=mapnik&marker=${settings.mapLatitude}%2C${settings.mapLongitude}`}
                    className="w-full h-full border-0"
                    loading="lazy"
                    title="Location Map"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <MapPin className="w-16 h-16 text-[#14B8A7] mx-auto mb-4" />
                      <p className="text-gray-600 font-medium">Map Location</p>
                      <p className="text-gray-500 text-sm">Configure coordinates in admin settings</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Media */}
              {socialLinks.length > 0 && (
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Connect With Us
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Follow us on social media to stay updated with our latest news and initiatives.
                  </p>
                  <div className="flex space-x-4">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-12 h-12 rounded-full bg-[#14B8A7]/10 flex items-center justify-center text-[#14B8A7] hover:bg-[#14B8A7] hover:text-white transition-all"
                        aria-label={social.label}
                      >
                        <social.icon className="w-5 h-5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick CTA */}
              <div className="bg-gradient-to-r from-[#F97316] to-[#EA580C] rounded-2xl p-8 text-white">
                <h3 className="text-xl font-semibold mb-2">
                  Ready to Make a Difference?
                </h3>
                <p className="text-white/90 mb-4">
                  Join our community of change-makers and help us build a better world.
                </p>
                <a
                  href="/donate"
                  className="inline-flex items-center px-6 py-2 rounded-lg font-semibold text-[#F97316] bg-white hover:bg-gray-100 transition-colors"
                >
                  Support Our Mission
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600">
              Find answers to common questions about our organization and how to get involved.
            </p>
          </motion.div>

          <div className="space-y-4">
            {[
              {
                q: "How can I volunteer with New World Alliances?",
                a: "We welcome volunteers from all backgrounds! Visit our Get Involved page or contact us directly to learn about current volunteer opportunities.",
              },
              {
                q: "Are donations tax-deductible?",
                a: "Yes, New World Alliances Foundation is a registered nonprofit organization. All donations are tax-deductible to the extent allowed by law.",
              },
              {
                q: "How can my organization partner with NWA?",
                a: "We're always looking for partnership opportunities. Please use the contact form above and select 'Partnership Opportunity' as the subject.",
              },
              {
                q: "How do I stay updated on NWA's initiatives?",
                a: "Subscribe to our newsletter, follow us on social media, or check our website regularly for updates on our projects and events.",
              },
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
