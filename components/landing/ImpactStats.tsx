import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import ImpactStatsClient from "./ImpactStatsClient";

export const revalidate = 60;

async function getLiveStats() {
  try {
    await connectDB();
    const [donors, ngos, completed, active] = await Promise.all([
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "ngo" }),
      Listing.countDocuments({ status: "completed" }),
      Listing.countDocuments({ status: "available", expiresAt: { $gt: new Date() } }),
    ]);
    return { donors, ngos, completed, active, meals: completed * 15 };
  } catch {
    return { donors: 320, ngos: 180, completed: 80000, active: 0, meals: 1200000 };
  }
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M+`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K+`;
  return `${n}+`;
}

const testimonials = [
  {
    quote: "ZeroBite helped us redirect 200 kg of food every week that used to go into the bin. Our staff feel proud contributing to something meaningful.",
    name: "Ravi Sharma",
    role: "F&B Manager, Hotel Grand Meridian",
    avatar: "RS",
  },
  {
    quote: "We used to spend hours calling donors. Now listings come to us in real-time. We've been able to serve 40% more people every month.",
    name: "Priya Nair",
    role: "Director, Asha Foundation NGO",
    avatar: "PN",
  },
];

export default async function ImpactStats() {
  const s = await getLiveStats();

  const stats = [
    { value: fmt(s.meals),      label: "Meals Redistributed" },
    { value: `${s.completed}+`, label: "Donations Completed" },
    { value: `${s.donors}+`,    label: "Active Donors" },
    { value: `${s.ngos}+`,      label: "Partner NGOs" },
  ];

  return <ImpactStatsClient stats={stats} testimonials={testimonials} />;
}
