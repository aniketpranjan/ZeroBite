import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import StatCard from "@/components/dashboard/StatCard";
import {
  Users,
  Package,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

async function getAdminStats() {
  await connectDB();
  const [
    totalUsers,
    totalDonors,
    totalNGOs,
    totalListings,
    availableListings,
    completedListings,
    claimedListings,
    recentListings,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "donor" }),
    User.countDocuments({ role: "ngo" }),
    Listing.countDocuments(),
    Listing.countDocuments({ status: "available" }),
    Listing.countDocuments({ status: "completed" }),
    Listing.countDocuments({ status: "claimed" }),
    Listing.find().sort({ createdAt: -1 }).limit(6).lean(),
    User.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  return {
    totalUsers, totalDonors, totalNGOs,
    totalListings, availableListings, completedListings, claimedListings,
    recentListings, recentUsers,
  };
}

const statusColors: Record<string, string> = {
  available: "bg-green-100 text-green-700",
  claimed:   "bg-blue-100 text-blue-700",
  completed: "bg-gray-100 text-gray-600",
  expired:   "bg-red-100 text-red-600",
};

const roleColors: Record<string, string> = {
  donor: "bg-blue-100 text-blue-700",
  ngo:   "bg-orange-100 text-orange-700",
  admin: "bg-purple-100 text-purple-700",
};

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") redirect("/login");

  const s = await getAdminStats();

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Admin Overview</h1>
        <p className="mt-1 text-sm text-gray-500">Platform-wide metrics at a glance</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users"     value={s.totalUsers}     subtitle={`${s.totalDonors} donors · ${s.totalNGOs} NGOs`} icon="Users"       color="blue"   />
        <StatCard title="Total Listings"  value={s.totalListings}  subtitle="All time"                                         icon="Package"     color="purple" />
        <StatCard title="Active / Claimed" value={s.availableListings + s.claimedListings} subtitle={`${s.availableListings} available, ${s.claimedListings} claimed`} icon="Clock" color="orange" />
        <StatCard title="Completed"       value={s.completedListings} subtitle="Successfully distributed"                      icon="CheckCircle" color="green"
          trend={s.totalListings > 0 ? { value: Math.round((s.completedListings / s.totalListings) * 100), label: "fulfilment rate" } : undefined}
        />
      </div>

      {/* Impact banner */}
      <div className="bg-gradient-to-r from-green-700 to-emerald-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-green-200" />
          <span className="text-sm font-medium text-green-100">Platform Impact</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-3">
          {[
            { label: "Meals Estimated",   value: `${s.completedListings * 15}+` },
            { label: "Active Donors",     value: s.totalDonors },
            { label: "Active NGOs",       value: s.totalNGOs },
            { label: "Success Rate",      value: s.totalListings > 0 ? `${Math.round((s.completedListings / s.totalListings) * 100)}%` : "—" },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-2xl font-extrabold">{value}</p>
              <p className="text-xs text-green-200 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Two-column: recent listings + recent users */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Listings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Recent Listings</h2>
            <Link href="/dashboard/admin/listings" className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {s.recentListings.length === 0 ? (
              <p className="p-8 text-center text-sm text-gray-400">No listings yet</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {s.recentListings.map((l) => (
                  <div key={l._id.toString()} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{l.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{l.quantity} {l.unit} · {l.donorName}</p>
                    </div>
                    <span className={`ml-3 flex-shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${statusColors[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Recent Users</h2>
            <Link href="/dashboard/admin/users" className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {s.recentUsers.length === 0 ? (
              <p className="p-8 text-center text-sm text-gray-400">No users yet</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {s.recentUsers.map((u) => (
                  <div key={u._id.toString()} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${roleColors[u.role] ?? "bg-gray-100 text-gray-600"}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
