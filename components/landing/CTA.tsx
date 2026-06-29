"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Building2, Heart } from "lucide-react";
import { FadeUp } from "@/components/ui/motion";

export default function CTA() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl p-12 lg:p-16 relative overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full" />

          <div className="relative text-center max-w-3xl mx-auto">
            <FadeUp>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
                Ready to Make Every Meal Count?
              </h2>
              <p className="mt-4 text-lg text-green-100/80 leading-relaxed">
                Join thousands of donors and NGOs already using ZeroBite to
                reduce food waste and feed communities.
              </p>
            </FadeUp>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/register?role=donor"
                className="inline-flex items-center justify-center gap-2 bg-white text-green-700 font-semibold px-8 py-4 rounded-xl hover:bg-green-50 transition-all shadow-lg group"
              >
                <Building2 className="w-5 h-5" />
                I&apos;m a Food Donor
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/register?role=ngo"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all group"
              >
                <Heart className="w-5 h-5" />
                I&apos;m an NGO
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mt-6 text-green-200/60 text-sm"
            >
              Free to join · No credit card required · Verified & secure
            </motion.p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
