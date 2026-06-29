"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Play, TrendingDown, Users, Utensils } from "lucide-react";

const stats = [
  { value: "1.3B", label: "Tonnes wasted yearly", icon: TrendingDown },
  { value: "828M", label: "People go hungry",     icon: Utensils },
  { value: "50K+", label: "NGOs need surplus",    icon: Users },
];

const cardVariants: Variants = {
  hidden:  { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: 0.2 + i * 0.12, ease: "easeOut" },
  }),
};

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 overflow-hidden pt-16">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl"
        />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, delay: 0.3, ease: "easeOut" }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl"
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-600/5 rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgb(255 255 255) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left — Copy ─────────────────────────────────────────── */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-green-800/50 border border-green-700/50 text-green-300 text-xs font-medium px-4 py-2 rounded-full mb-6"
            >
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              HH305 Smart Surplus Food Redistribution
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight"
            >
              Turn Surplus Food
              <br />
              into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                Zero Hunger
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="mt-6 text-lg text-green-100/80 leading-relaxed max-w-lg"
            >
              ZeroBite connects restaurants, hotels, and food businesses with
              verified NGOs in real-time — ensuring surplus food reaches people
              who need it most, before it goes to waste.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38 }}
              className="mt-10 flex flex-col sm:flex-row gap-4"
            >
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 bg-white text-green-800 font-semibold px-7 py-3.5 rounded-xl hover:bg-green-50 transition-all shadow-lg shadow-black/20 group"
              >
                Start Donating
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 border border-white/20 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-white/10 transition-all group"
              >
                <Play className="w-4 h-4 text-green-300" />
                See How It Works
              </a>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="mt-10 flex items-center gap-6 text-green-300/70 text-sm"
            >
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 border-2 border-green-900 flex items-center justify-center text-xs font-bold text-white">
                    {["A", "B", "C", "D"][i]}
                  </div>
                ))}
              </div>
              <span><strong className="text-white">2,400+</strong> donors already onboard</span>
            </motion.div>
          </div>

          {/* ── Right — Cards ────────────────────────────────────────── */}
          <div className="flex flex-col gap-5">
            {/* Stats card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
              className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Food Waste — A Crisis We Can Fix</h3>
                <span className="text-green-400 text-xs font-medium bg-green-900/50 px-3 py-1 rounded-full">Live Data</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {stats.map(({ value, label, icon: Icon }, i) => (
                  <motion.div
                    key={label}
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-center"
                  >
                    <div className="flex justify-center mb-2">
                      <Icon className="w-5 h-5 text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-white">{value}</p>
                    <p className="text-xs text-green-300/70 mt-1">{label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Live listing cards */}
            {[
              {
                bg: "bg-green-500",
                icon: Utensils,
                title: "Fresh Meals Available",
                sub: "Hotel Sunshine — Mumbai Central",
                right: { top: "45 kg", bottom: "2 hrs left" },
              },
              {
                bg: "bg-orange-500",
                icon: Users,
                title: "NGO Pickup Confirmed",
                sub: "Asha Foundation collecting 120 kg",
                badge: true,
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.45 + i * 0.12, ease: "easeOut" }}
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-5 flex items-center gap-4"
              >
                <div className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm">{card.title}</p>
                  <p className="text-green-300/70 text-xs mt-0.5">{card.sub}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {card.right ? (
                    <>
                      <p className="text-green-400 font-bold">{card.right.top}</p>
                      <p className="text-green-300/50 text-xs">{card.right.bottom}</p>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-green-400 text-xs font-medium">
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                      Active
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 80L48 69.3C96 58.7 192 37.3 288 32C384 26.7 480 37.3 576 48C672 58.7 768 69.3 864 64C960 58.7 1056 37.3 1152 32C1248 26.7 1344 37.3 1392 42.7L1440 48V80H1392C1344 80 1248 80 1152 80C1056 80 960 80 864 80C768 80 672 80 576 80C480 80 384 80 288 80C192 80 96 80 48 80H0Z" fill="white" />
        </svg>
      </div>
    </section>
  );
}
