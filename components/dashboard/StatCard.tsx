"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Package, Clock, CheckCircle, Leaf, Users, BarChart2,
  TrendingUp, Star, Truck, Trophy, Award, Zap, Search,
  type LucideIcon,
} from "lucide-react";

// ── Icon registry — only plain strings cross the server→client boundary ────────
const iconMap: Record<string, LucideIcon> = {
  Package, Clock, CheckCircle, Leaf, Users, BarChart2,
  TrendingUp, Star, Truck, Trophy, Award, Zap, Search,
};

export type StatCardIcon = keyof typeof iconMap;

interface StatCardProps {
  title:     string;
  value:     string | number;
  subtitle?: string;
  /** Pass the icon NAME as a string, e.g. "Package" */
  icon:      StatCardIcon;
  color?:    "green" | "blue" | "orange" | "purple" | "red";
  trend?:    { value: number; label: string };
  delay?:    number;
}

const colorMap = {
  green:  { icon: "bg-green-100 text-green-600" },
  blue:   { icon: "bg-blue-100 text-blue-600" },
  orange: { icon: "bg-orange-100 text-orange-600" },
  purple: { icon: "bg-purple-100 text-purple-600" },
  red:    { icon: "bg-red-100 text-red-600" },
};

export default function StatCard({
  title, value, subtitle, icon, color = "green", trend, delay = 0,
}: StatCardProps) {
  const c    = colorMap[color];
  const Icon = iconMap[icon] ?? Package;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.93, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      whileHover={{ y: -2, transition: { duration: 0.18 } }}
      className="rounded-2xl border border-gray-100 p-5 bg-white hover:shadow-sm transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
          <motion.p
            key={String(value)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-1.5 text-2xl font-bold text-gray-900"
          >
            {value}
          </motion.p>
          {subtitle && <p className="mt-0.5 text-xs text-gray-400 truncate">{subtitle}</p>}
          {trend && (
            <p className={cn("mt-1.5 text-xs font-medium", trend.value >= 0 ? "text-green-600" : "text-red-500")}>
              {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        <motion.div
          whileHover={{ rotate: 8, scale: 1.1, transition: { duration: 0.18 } }}
          className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ml-3", c.icon)}
        >
          <Icon className="w-5 h-5" />
        </motion.div>
      </div>
    </motion.div>
  );
}
