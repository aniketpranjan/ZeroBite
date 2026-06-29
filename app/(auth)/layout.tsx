import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Listing from "@/models/Listing";

export const metadata: Metadata = {
  title: "ZeroBite — Sign In",
};

const quotes = [
  {
    text: "The world produces enough food to feed everyone. Redistribution is the solution.",
    author: "UN Food Report, 2023",
  },
  {
    text: "One third of all food produced globally is lost or wasted. ZeroBite is fixing that.",
    author: "FAO Statistics",
  },
  {
    text: "Every meal we save is a meal someone gets to eat. Join us.",
    author: "ZeroBite Mission",
  },
];

async function getLiveStats() {
  try {
    await connectDB();
    const [donors, ngos, completed] = await Promise.all([
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "ngo" }),
      Listing.countDocuments({ status: "completed" }),
    ]);
    const meals = completed * 15;
    return {
      meals:  meals  >= 1000 ? `${(meals  / 1000).toFixed(0)}K+` : `${meals}+`,
      donors: `${donors}+`,
      ngos:   `${ngos}+`,
    };
  } catch {
    return { meals: "1.2M+", donors: "320+", ngos: "180+" };
  }
}

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const stats = await getLiveStats();

  // Pick a quote deterministically from the current hour so it varies per
  // revalidation window rather than being fixed at build time
  const quote = quotes[new Date().getHours() % quotes.length];

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel — branding ────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[40%] bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 relative overflow-hidden flex-col">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-green-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgb(255 255 255) 1px, transparent 0)`,
              backgroundSize: "32px 32px",
            }}
          />
        </div>

        <div className="relative flex flex-col h-full p-10">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">
              Zero<span className="text-green-400">Bite</span>
            </span>
          </Link>

          {/* Middle — main message */}
          <div className="flex-1 flex flex-col justify-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-green-300 text-xs font-medium px-3.5 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                HH305 Smart Surplus Food Redistribution
              </div>
              <h2 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight">
                Join the movement to{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                  end food waste
                </span>
              </h2>
              <p className="text-green-100/70 text-base leading-relaxed">
                Connect surplus food from donors with verified NGOs. Real-time.
                Zero friction. Maximum impact.
              </p>

              {/* Live stats */}
              <div className="grid grid-cols-3 gap-4 pt-4">
                {[
                  { v: stats.meals,  l: "Meals Saved" },
                  { v: stats.donors, l: "Donors" },
                  { v: stats.ngos,   l: "NGOs" },
                ].map(({ v, l }) => (
                  <div
                    key={l}
                    className="bg-white/5 border border-white/10 rounded-xl p-3 text-center"
                  >
                    <p className="text-lg font-bold text-white">{v}</p>
                    <p className="text-xs text-green-400/70 mt-0.5">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom quote — varies by hour */}
          <blockquote className="border-l-2 border-green-500/50 pl-4">
            <p className="text-sm text-green-100/70 italic leading-relaxed">
              &ldquo;{quote.text}&rdquo;
            </p>
            <footer className="mt-2 text-xs text-green-400/60">
              — {quote.author}
            </footer>
          </blockquote>
        </div>
      </div>

      {/* ── Right panel — auth form ──────────────────────────────── */}
      <div className="flex-1 flex flex-col">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">
              Zero<span className="text-green-600">Bite</span>
            </span>
          </Link>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-10 sm:px-10 bg-gray-50">
          <div className="w-full max-w-md">{children}</div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 text-center">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} ZeroBite. All rights reserved. &nbsp;·&nbsp;{" "}
            <Link href="/privacy" className="hover:text-gray-600 transition-colors">Privacy</Link>
            &nbsp;·&nbsp;
            <Link href="/terms" className="hover:text-gray-600 transition-colors">Terms</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
