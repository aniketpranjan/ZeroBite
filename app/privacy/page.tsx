import Link from "next/link";
import { Leaf, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — ZeroBite",
  description: "Learn how ZeroBite collects, uses, and protects your personal data.",
};

const sections = [
  {
    title: "1. Data We Collect",
    body: `When you register, we collect your name, email address, and the password you create (stored as a one-way hash — we never store your plain-text password). If you sign in with Google, we receive your name, email, and profile picture from Google. For donors, we may also store your phone number, organisation name, and pickup address. Listing data (food descriptions, photos, location, expiry times) is stored and displayed to NGO users.`,
  },
  {
    title: "2. How We Use Your Data",
    body: `We use your data to operate the Platform — creating and displaying food listings, sending real-time notifications to NGOs, authenticating your account, and powering the analytics dashboards. We do not sell your personal data to third parties. Aggregated, anonymised statistics (total donations, meals redistributed) may be displayed publicly on the landing page.`,
  },
  {
    title: "3. Data Storage & Security",
    body: `User data is stored in MongoDB Atlas (cloud-hosted, encrypted at rest). Passwords are hashed using bcrypt with a cost factor of 12 before storage. Images are stored via Cloudinary. Authentication tokens (JWTs) are short-lived and stored as HTTP-only cookies managed by NextAuth. We use TLS (HTTPS) for all data in transit.`,
  },
  {
    title: "4. Third-Party Services",
    body: `ZeroBite uses the following third-party services: MongoDB Atlas (database), Cloudinary (image hosting), Pusher (real-time notifications), Google OAuth (optional sign-in), and Vercel (hosting). Each service processes data according to its own privacy policy. We only share the minimum data necessary for each service to function.`,
  },
  {
    title: "5. Cookies & Sessions",
    body: `ZeroBite uses a single session cookie managed by NextAuth to keep you signed in. We do not use tracking cookies, advertising cookies, or analytics cookies. You can clear cookies at any time via your browser settings, which will sign you out of the Platform.`,
  },
  {
    title: "6. Your Rights",
    body: `You have the right to access the personal data we hold about you, request correction of inaccurate data, request deletion of your account and associated data, and withdraw consent for data processing. To exercise these rights, contact us via the Contact page. We will respond within 30 days.`,
  },
  {
    title: "7. Data Retention",
    body: `We retain your account data for as long as your account is active. Expired and completed listings are retained for 12 months for audit and impact reporting, then deleted. Password reset tokens expire after 1 hour and are automatically deleted by the database.`,
  },
  {
    title: "8. Children's Privacy",
    body: `ZeroBite is not directed at children under 18. We do not knowingly collect personal data from anyone under 18. If you believe a minor has registered, contact us and we will delete the account promptly.`,
  },
  {
    title: "9. Changes to This Policy",
    body: `We may update this Privacy Policy periodically. We will notify registered users of material changes via the Platform. Continued use after changes take effect constitutes acceptance.`,
  },
  {
    title: "10. Contact",
    body: `For privacy-related questions or to exercise your rights, please use the Contact page.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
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
        <div className="mb-10">
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            Legal
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900">Privacy Policy</h1>
          <p className="mt-2 text-sm text-gray-500">Last updated: June 2026</p>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-8">
          <p className="text-sm text-blue-800 leading-relaxed">
            <strong>Short version:</strong> We collect only what we need to run the platform. We hash your password, don&apos;t sell your data, and you can request deletion at any time.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          {sections.map(({ title, body }) => (
            <div key={title} className="px-7 py-6">
              <h2 className="text-base font-bold text-gray-900 mb-3">{title}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <Link href="/terms" className="text-green-600 hover:text-green-700 font-medium hover:underline">
            Terms of Service →
          </Link>
          <Link href="/contact" className="text-green-600 hover:text-green-700 font-medium hover:underline">
            Contact Us →
          </Link>
        </div>
      </main>
    </div>
  );
}
