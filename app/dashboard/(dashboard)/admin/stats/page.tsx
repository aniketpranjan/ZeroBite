import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import StatCard from "@/components/dashboard/StatCard";
import CategoryChart from "./CategoryChart";
import StatusDonut from "./StatusDonut";
import {
  Users, Package, CheckCircle, TrendingUp,
  BarChart2, Leaf, Clock,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics — ZeroBite" };

async function getDetailedStats() {
  await connectDB();

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers, donors, ngos,
    totalListings, available, claimed, completed, expired,
    newUsersThisMonth, newListingsThisMonth, completedThisMonth,
    byCategory,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "donor" }),
    User.countDocuments({ role: "ngo" }),
    Listing.countDocuments(),
    Listing.countDocuments({ status: "available" }),
    Listing.countDocuments({ status: "claimed" }),
    Listing.countDocuments({ status: "completed" }),
    Listing.countDocuments({ status: "expired" }),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Listing.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Listing.countDocuments({ status: "completed", completedAt: { $gte: thirtyDaysAgo } }),
    Listing.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  return {
    totalUsers, donors, ngos,
    totalListings, available, claimed, completed, expired,
    newUsersThisMonth, newListingsThisMonth, completedThisMonth,
    byCategory: byCategory.map((b: { _id: string; count: number }) => ({
      category: b._id,
      count:    b.count,
    })),
    fulfilmentRate: totalListings > 0 ? Math.round((completed / totalListings) * 100) : 0,
    estimatedMeals: completed * 15,
  };
}

export default async function AdminStatsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") redirect("/login");

  const s = await getDetailedStats();

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Platform Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">Lifetime metrics and last-30-day trends</p>
      </div>

      {/* ── User stats ────────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Users</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users"    value={s.totalUsers}        icon="Users"      color="blue"   subtitle="All registered" />
          <StatCard title="Donors"         value={s.donors}            icon="Package"    color="green"  subtitle="Food providers" />
          <StatCard title="NGOs"           value={s.ngos}              icon="Leaf"       color="orange" subtitle="Verified partners" />
          <StatCard title="New This Month" value={s.newUsersThisMonth} icon="TrendingUp" color="purple" subtitle="Last 30 days" />
        </div>
      </section>

      {/* ── Listing stats ─────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Listings</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Listings"   value={s.totalListings}           icon="Package"    color="blue"   />
          <StatCard title="Active / Claimed" value={s.available + s.claimed}   icon="Clock"      color="orange" subtitle={`${s.available} available, ${s.claimed} claimed`} />
          <StatCard title="Completed"        value={s.completed}               icon="CheckCircle"color="green"  />
          <StatCard title="Expired"          value={s.expired}                 icon="BarChart2"  color="red"    subtitle="Not claimed in time" />
        </div>
      </section>

      {/* ── Impact banner ─────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Impact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl p-6 text-white sm:col-span-2">
            <p className="text-xs font-medium text-green-200 uppercase tracking-wide mb-1">
              Estimated Meals Saved
            </p>
            <p className="text-5xl font-extrabold">{s.estimatedMeals.toLocaleString()}+</p>
            <p className="mt-2 text-sm text-green-100/80">
              Based on {s.completed} completed donation{s.completed !== 1 ? "s" : ""} × 15 meals
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Fulfilment Rate</p>
            <div>
              <p className="text-4xl font-extrabold text-gray-900">{s.fulfilmentRate}%</p>
              <p className="text-xs text-gray-400 mt-1">
                {s.completed} of {s.totalListings} listings completed
              </p>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${s.fulfilmentRate}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Charts ────────────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Breakdown</h2>
        <div className="grid lg:grid-cols-2 gap-5">
          <CategoryChart data={s.byCategory} total={s.totalListings} />
          <StatusDonut
            available={s.available}
            claimed={s.claimed}
            completed={s.completed}
            expired={s.expired}
          />
        </div>
      </section>

      {/* ── Last 30 days ──────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Last 30 Days</h2>
        <div className="grid grid-cols-3 gap-4">
          <StatCard title="New Users"    value={s.newUsersThisMonth}    icon="Users"       color="blue"   />
          <StatCard title="New Listings" value={s.newListingsThisMonth} icon="Package"     color="green"  />
          <StatCard title="Completed"    value={s.completedThisMonth}   icon="CheckCircle" color="orange" />
        </div>
      </section>
    </div>
  );
}
