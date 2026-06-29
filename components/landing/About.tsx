"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Leaf, Target, HeartHandshake, Zap } from "lucide-react";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui/motion";

const values = [
  {
    icon: Target,
    title: "Zero Waste Mission",
    description:
      "Every kilogram of food saved is a meal for someone in need and carbon kept out of the atmosphere. We built ZeroBite to make that exchange frictionless.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: HeartHandshake,
    title: "Community First",
    description:
      "We partner exclusively with verified NGOs and trusted food businesses, ensuring every connection on the platform is accountable and safe.",
    color: "bg-orange-50 text-orange-600",
  },
  {
    icon: Zap,
    title: "Real-Time Technology",
    description:
      "From instant Pusher notifications to automated expiry sweeps — our tech stack is purpose-built for time-sensitive food redistribution.",
    color: "bg-blue-50 text-blue-600",
  },
];

const team = [
  { initials: "AP", name: "Aniket Pranjan", role: "Founder & Full-Stack Engineer" },
  { initials: "ZB", name: "ZeroBite Team",  role: "HH305 Hackathon Project" },
];

export default function About() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeUp className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            About ZeroBite
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
            Built to Bridge the Gap Between{" "}
            <span className="text-green-600">Surplus and Scarcity</span>
          </h2>
          <p className="mt-4 text-gray-500 text-lg leading-relaxed">
            ZeroBite was created for the HH305 Smart Surplus Food Redistribution
            Hackathon with one goal: make it dead simple for food businesses to
            donate surplus and for NGOs to receive it.
          </p>
        </FadeUp>

        {/* Values — staggered cards */}
        <Stagger className="grid md:grid-cols-3 gap-6 mb-16" staggerDelay={0.12}>
          {values.map(({ icon: Icon, title, description, color }) => (
            <StaggerItem key={title}>
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-gray-50 rounded-2xl p-7 border border-gray-100 hover:shadow-md transition-all duration-200 h-full"
              >
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Tech stack banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 lg:p-10 text-white mb-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Leaf className="w-5 h-5 text-green-200" />
                <span className="text-sm font-medium text-green-200">Tech Stack</span>
              </div>
              <h3 className="text-2xl font-extrabold">Built with Modern Web Technology</h3>
              <p className="mt-2 text-green-100/80 text-sm max-w-lg">
                Next.js 16 App Router · MongoDB Atlas · NextAuth v5 · Pusher real-time ·
                Cloudinary images · Tailwind CSS · Deployed on Vercel
              </p>
            </div>
            <Link
              href="/register"
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 bg-white text-green-700 font-semibold px-7 py-3.5 rounded-xl hover:bg-green-50 transition-colors shadow-lg"
            >
              Get Started Free
            </Link>
          </div>
        </motion.div>

        {/* Team */}
        <FadeUp className="text-center">
          <h3 className="text-lg font-bold text-gray-900 mb-6">The Team</h3>
          <div className="flex flex-wrap justify-center gap-6">
            {team.map(({ initials, name, role }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
                className="flex items-center gap-3 bg-gray-50 rounded-xl px-5 py-3 border border-gray-100"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {initials}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-800">{name}</p>
                  <p className="text-xs text-gray-400">{role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
