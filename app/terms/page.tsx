import Link from "next/link";
import { Leaf, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — ZeroBite",
  description: "Read the ZeroBite Terms of Service for food donors and NGO partners.",
};

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: `By creating an account or using ZeroBite (the "Platform"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Platform. ZeroBite is a technology platform that facilitates connections between food donors and non-governmental organisations (NGOs). We are not a food distributor, logistics provider, or charity.`,
  },
  {
    title: "2. Eligibility",
    body: `You must be at least 18 years old and legally capable of entering into contracts to use ZeroBite. By registering, you represent that all information you provide is accurate, current, and complete. Organisations must be legally registered entities in their respective jurisdictions.`,
  },
  {
    title: "3. Donor Responsibilities",
    body: `Donors agree to list only food that is safe for human consumption at the time of posting, accurately describe the type, quantity, and condition of food, ensure the food is available for pickup within the stated time window, and not list food that has been adulterated, contaminated, or is past its safe use period. ZeroBite is not liable for the quality or safety of food listed on the Platform.`,
  },
  {
    title: "4. NGO Responsibilities",
    body: `NGOs agree to collect claimed food promptly and within the stated pickup window, use collected food solely for charitable distribution to communities in need, maintain any applicable food handling licences or certifications required by local law, and mark pickups as completed on the Platform after successful collection.`,
  },
  {
    title: "5. Prohibited Conduct",
    body: `Users must not list food for commercial resale, use the Platform for any unlawful purpose, attempt to manipulate or game the matching or notification system, upload false, misleading, or fraudulent listing information, or harass, abuse, or harm other users of the Platform.`,
  },
  {
    title: "6. Intellectual Property",
    body: `ZeroBite and its logo, design, and original content are the intellectual property of the ZeroBite project. User-submitted content (listing descriptions, photos) remains owned by the user, but you grant ZeroBite a non-exclusive, royalty-free licence to display it on the Platform.`,
  },
  {
    title: "7. Limitation of Liability",
    body: `ZeroBite is provided on an "as is" and "as available" basis. To the maximum extent permitted by applicable law, ZeroBite disclaims all warranties and shall not be liable for any indirect, incidental, or consequential damages arising from use of the Platform, including damages related to food safety, failed pickups, or data loss.`,
  },
  {
    title: "8. Termination",
    body: `ZeroBite reserves the right to suspend or terminate any account that violates these Terms, engages in prohibited conduct, or posts unsafe food listings, at any time without prior notice.`,
  },
  {
    title: "9. Changes to Terms",
    body: `We may update these Terms from time to time. Continued use of the Platform after changes are posted constitutes acceptance of the revised Terms. We will notify users of material changes via the Platform.`,
  },
  {
    title: "10. Contact",
    body: `Questions about these Terms? Contact us at the address on our Contact page.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-sm">
              Zero<span className="text-green-600">Bite</span>
            </span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Title */}
        <div className="mb-10">
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            Legal
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900">Terms of Service</h1>
          <p className="mt-2 text-sm text-gray-500">Last updated: June 2026</p>
        </div>

        {/* Intro */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5 mb-8">
          <p className="text-sm text-green-800 leading-relaxed">
            These Terms govern your use of the ZeroBite platform. By using ZeroBite, you agree to connect food donors with NGOs in good faith, handle all food safely, and use the platform only for its intended charitable purpose.
          </p>
        </div>

        {/* Sections */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          {sections.map(({ title, body }) => (
            <div key={title} className="px-7 py-6">
              <h2 className="text-base font-bold text-gray-900 mb-3">{title}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        {/* Footer nav */}
        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <Link href="/privacy" className="text-green-600 hover:text-green-700 font-medium hover:underline">
            Privacy Policy →
          </Link>
          <Link href="/contact" className="text-green-600 hover:text-green-700 font-medium hover:underline">
            Contact Us →
          </Link>
        </div>
      </main>
    </div>
  );
}
