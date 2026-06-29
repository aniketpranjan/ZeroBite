import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { calculateImpact, fmt } from "@/lib/impact";
import { Leaf, Droplets, Wind, TreeDeciduous, Utensils, Package, TrendingUp } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Environmental Impact — ZeroBite" };

export default async function ImpactPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectDB();

  const [completed, totalListings, totalDonors, totalNGOs] = await Promise.all([
    Listing.countDocuments({ status: "completed" }),
    Listing.countDocuments(),
    User.countDocuments({ role: "donor" }),
    User.countDocuments({ role: "ngo" }),
  ]);

  const impact = calculateImpact(completed);

  const stats = [
    {
      icon: Utensils,
      label: "Meals Saved",
      value: fmt(impact.mealsSaved),
      raw: impact.mealsSaved,
      color: "bg-green-50 text-green-600",
      bar: "bg-green-500",
      desc: "Nutritious meals redistributed to people in need",
    },
    {
      icon: Package,
      label: "Food Saved",
      value: `${fmt(impact.kgFoodSaved)} kg`,
      raw: impact.kgFoodSaved,
      color: "bg-blue-50 text-blue-600",
      bar: "bg-blue-500",
      desc: "Kilograms of food diverted from landfill",
    },
    {
      icon: Wind,
      label: "CO₂ Prevented",
      value: `${fmt(impact.co2SavedKg)} kg`,
      raw: impact.co2SavedKg,
      color: "bg-sky-50 text-sky-600",
      bar: "bg-sky-500",
      desc: "CO₂-equivalent emissions avoided",
    },
    {
      icon: Droplets,
      label: "Water Saved",
      value: `${fmt(impact.waterSavedLitres)} L`,
      raw: impact.waterSavedLitres,
      color: "bg-teal-50 text-teal-600",
      bar: "bg-teal-500",
      desc: "Litres of water saved in food production",
    },
    {
      icon: TreeDeciduous,
      label: "Trees Equivalent",
      value: fmt(impact.treesEquivalent),
      raw: impact.treesEquivalent,
      color: "bg-emerald-50 text-emerald-600",
      bar: "bg-emerald-500",
      desc: "Number of trees absorbing same CO₂ for one year",
    },
    {
      icon: Leaf,
      label: "Waste Reduced",
      value: `${fmt(impact.wasteReducedKg)} kg`,
      raw: impact.wasteReducedKg,
      color: "bg-lime-50 text-lime-600",
      bar: "bg-lime-500",
      desc: "Organic waste kept out of landfill",
    },
  ];

  const maxRaw = Math.max(...stats.map(s => s.raw), 1);

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Environmental Impact</h1>
        <p className="mt-1 text-sm text-gray-500">
          Real-world impact of {completed} completed donation{completed !== 1 ? "s" : ""} on ZeroBite
        </p>
      </div>

      {/* Hero banner */}
      <div className="bg-gradient-to-br from-green-700 via-emerald-700 to-teal-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-green-300" />
            <span className="text-sm font-medium text-green-200">Platform Impact — All Time</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-4xl font-black">{fmt(impact.mealsSaved)}+</p>
              <p className="text-xs text-green-200 mt-1">Meals redistributed</p>
            </div>
            <div>
              <p className="text-4xl font-black">{fmt(impact.co2SavedKg)}kg</p>
              <p className="text-xs text-green-200 mt-1">CO₂ prevented</p>
            </div>
            <div>
              <p className="text-4xl font-black">{totalDonors}+</p>
              <p className="text-xs text-green-200 mt-1">Active donors</p>
            </div>
            <div>
              <p className="text-4xl font-black">{totalNGOs}+</p>
              <p className="text-xs text-green-200 mt-1">Partner NGOs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Impact cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ icon: Icon, label, value, raw, color, bar, desc }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{label}</p>
                <p className="text-xl font-extrabold text-gray-900">{value}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
            {/* Progress bar relative to largest metric */}
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className={`${bar} h-1.5 rounded-full transition-all`}
                style={{ width: `${Math.max(4, Math.round((raw / maxRaw) * 100))}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Methodology note */}
      <div className="bg-gray-50 rounded-2xl border border-gray-100 p-5">
        <p className="text-xs font-semibold text-gray-700 mb-2">How we calculate this</p>
        <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
          <li>Each completed donation saves ~15 meals on average</li>
          <li>1 meal ≈ 0.4 kg food · 1 kg food ≈ 2.5 kg CO₂e (FAO data)</li>
          <li>Water footprint: ~1,000 L per kg food</li>
          <li>1 tree sequesters ~20 kg CO₂ per year</li>
        </ul>
      </div>
    </div>
  );
}
