"use client";

import { motion } from "framer-motion";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui/motion";

interface Props {
  stats: { value: string; label: string }[];
  testimonials: { quote: string; name: string; role: string; avatar: string }[];
}

export default function ImpactStatsClient({ stats, testimonials }: Props) {
  return (
    <section id="impact" className="py-24 bg-green-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeUp className="text-center mb-16">
          <span className="inline-block text-xs font-semibold text-green-400 uppercase tracking-widest bg-green-900/50 px-3 py-1 rounded-full mb-4">
            Our Impact
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Real Numbers, Real Change
          </h2>
          <p className="mt-3 text-sm text-green-400/60">Live from the platform</p>
        </FadeUp>

        {/* Stat cards — staggered pop in */}
        <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-20" staggerDelay={0.1}>
          {stats.map(({ value, label }) => (
            <StaggerItem key={label}>
              <motion.div
                whileHover={{ scale: 1.04, transition: { duration: 0.2 } }}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-colors cursor-default"
              >
                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                  {value}
                </p>
                <p className="mt-2 text-sm text-green-300/70">{label}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Testimonials — slide up */}
        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map(({ quote, name, role, avatar }, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.55, delay: i * 0.15, ease: "easeOut" }}
              className="bg-white/5 border border-white/10 rounded-2xl p-8"
            >
              {/* Quote marks */}
              <div className="text-green-500/40 text-5xl font-serif leading-none mb-2 select-none">&ldquo;</div>
              <p className="text-green-100/90 text-base leading-relaxed mb-6">
                {quote}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {avatar}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{name}</p>
                  <p className="text-green-400/70 text-xs">{role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
