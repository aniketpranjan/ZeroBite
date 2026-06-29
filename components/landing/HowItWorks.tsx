"use client";

import { ClipboardList, Truck, HeartHandshake, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { FadeUp } from "@/components/ui/motion";

const steps = [
  {
    icon: ClipboardList,
    step: "01",
    title: "List Surplus Food",
    description:
      "Donors (restaurants, hotels, caterers) list available surplus food with quantity, type, pickup time, and location in under 2 minutes.",
    color: "bg-blue-50 text-blue-600",
    border: "border-blue-100",
  },
  {
    icon: Truck,
    step: "02",
    title: "NGOs Get Notified",
    description:
      "Verified NGOs receive real-time alerts for nearby listings. They browse, claim, and schedule pickups instantly through the platform.",
    color: "bg-orange-50 text-orange-600",
    border: "border-orange-100",
  },
  {
    icon: HeartHandshake,
    step: "03",
    title: "Food Reaches People",
    description:
      "NGOs collect the food and distribute it to shelters, orphanages, and communities in need — tracked on the platform.",
    color: "bg-green-50 text-green-600",
    border: "border-green-100",
  },
  {
    icon: BarChart3,
    step: "04",
    title: "Track Your Impact",
    description:
      "Both donors and NGOs get detailed dashboards showing meals distributed, CO₂ saved, and communities reached.",
    color: "bg-purple-50 text-purple-600",
    border: "border-purple-100",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeUp className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            How ZeroBite Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
            From Surplus to Served,{" "}
            <span className="text-green-600">in Minutes</span>
          </h2>
          <p className="mt-4 text-gray-500 text-lg">
            A frictionless 4-step process that connects food providers with
            communities who need it most.
          </p>
        </FadeUp>

        {/* Steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-14 left-[calc(12.5%+2rem)] right-[calc(12.5%+2rem)] h-px border-t-2 border-dashed border-gray-200" />

          {steps.map(({ icon: Icon, step, title, description, color, border }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.12, ease: "easeOut" }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`relative bg-white border ${border} rounded-2xl p-6 hover:shadow-lg transition-shadow group`}
            >
              <div className="flex items-center gap-4 mb-4">
                <motion.div
                  whileHover={{ scale: 1.12 }}
                  transition={{ duration: 0.2 }}
                  className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
                <span className="text-3xl font-black text-gray-100 select-none">{step}</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
