import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Pickup from "@/models/Pickup";
import Listing from "@/models/Listing";
import Reward from "@/models/Reward";
import StatCard from "@/components/dashboard/StatCard";
import {
  Truck, CheckCircle, Star, Trophy,
  ArrowRight, Package, Zap,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Volunteer Dashboard — ZeroBite" };

const statusColors: Record<string, string> = {
  reserved:   "bg-blue-100 text-blue-700",
  picked_up:  "bg-orange-100 text-orange-700",
  delivered:  "bg-green-100 text-green-700",
  cancelled:  "bg-red-100 text-red-600",
};

const badgeEmoji: Record<string, string> = {
  first_donation:     "🌱",
  first_pickup:       "🚀",
  ten_donations:      "⭐",
  hundred_meals:      "🍽️",
  zero_waste_hero:    "🌍",
  early_bird:         "🐦",
  super_volunteer:    "💪",
  community_champion: "🏆",
};

export default async function VolunteerDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "volunteer") redirect("/login");

  await connectDB();

  const [pickups, reward, availableCount] = await Promise.all([
    Pickup.find({ volunteerId: session.user.id }).sort({ createdAt: -1 }).limit(10).lean(),
    Reward.findOne({ userId: session.user.id }).lean(),
    Listing.countDocuments({ status: { $in: ["available", "claimed"] } }),
  ]);

  const completed = pickups.filter(p => p.status === "delivered").length;
  const active    = pickups.filter(p => ["reserved","picked_up"].includes(p.status)).length;
  const firstName = session.user.name?.split(" ")[0] ?? "there";

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Hey, {firstName}! 🚴
          </h1>
          <p className="mt-1 text-sm text-gray-500">Your volunteer impact at a glance</p>
        </div>
        <Link
          href="/dashboard/volunteer/pickups"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          <Truck className="w-4 h-4" />
          View All Pickups
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Pickups"  value={active}        icon="Truck"        color="orange" subtitle="In progress" />
        <StatCard title="Delivered"       value={completed}     icon="CheckCircle"  color="green"  subtitle="All time" />
        <StatCard title="Points"          value={reward?.points ?? 0} icon="Star"   color="purple" subtitle={`Level ${reward?.level ?? 1}`} />
        <StatCard title="Available Now"   value={availableCount} icon="Package"    color="blue"   subtitle="Ready for pickup" />
      </div>

      {/* XP progress bar */}
      {reward && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Level {reward.level}</p>
                <p className="text-xs text-gray-400">{reward.xp} XP total</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">
              {reward.xp} XP
            </span>
          </div>
          {/* XP bar — approximate progress to next level */}
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-violet-500 to-indigo-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(100, (reward.xp % 500) / 5)}%` }}
            />
          </div>
        </div>
      )}

      {/* Badges */}
      {reward && reward.badges.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Your Badges</h2>
            <Link href="/dashboard/volunteer/badges"
              className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {reward.badges.map((b) => (
              <div key={b} className="flex items-center gap-1.5 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl px-3 py-2">
                <span className="text-lg">{badgeEmoji[b] ?? "🏅"}</span>
                <span className="text-xs font-semibold text-amber-800 capitalize">{b.replace(/_/g, " ")}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent pickups */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Recent Pickups</h2>
          <Link href="/dashboard/volunteer/pickups"
            className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pickups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <Truck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-base font-semibold text-gray-800">No pickups yet</p>
            <p className="text-sm text-gray-400 mt-1">Browse available food and accept a pickup to get started</p>
            <Link href="/dashboard/volunteer/pickups"
              className="mt-4 inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors">
              Browse Available Food
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-50">
              {pickups.map((p) => (
                <div key={p._id.toString()} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{p.listingTitle}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Token: <span className="font-mono font-bold text-gray-700">{p.pickupToken}</span>
                      &nbsp;·&nbsp;From {p.donorName}
                    </p>
                  </div>
                  <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ml-3 ${statusColors[p.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {p.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Leaderboard link */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-5 text-white flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-5 h-5 text-amber-200" />
            <span className="text-sm font-semibold text-amber-100">Leaderboard</span>
          </div>
          <p className="text-xl font-extrabold">{reward?.points ?? 0} points</p>
          <p className="text-xs text-amber-100/80 mt-0.5">Keep donating to climb the ranks!</p>
        </div>
        <Link href="/dashboard/volunteer/leaderboard"
          className="flex-shrink-0 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
          View Rankings
        </Link>
      </div>
    </div>
  );
}
