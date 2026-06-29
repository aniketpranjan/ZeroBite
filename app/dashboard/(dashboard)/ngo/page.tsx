import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import StatCard from "@/components/dashboard/StatCard";
import {
  Search,
  CheckCircle,
  Clock,
  Leaf,
  ArrowRight,
  Package,
} from "lucide-react";

async function getNgoStats(ngoId: string) {
  await connectDB();
  const [claimed, completed, available] = await Promise.all([
    Listing.countDocuments({ claimedBy: ngoId, status: "claimed" }),
    Listing.countDocuments({ claimedBy: ngoId, status: "completed" }),
    Listing.countDocuments({ status: "available", expiresAt: { $gt: new Date() } }),
  ]);
  const recentClaims = await Listing.find({ claimedBy: ngoId })
    .sort({ claimedAt: -1 })
    .limit(5)
    .lean();
  return { claimed, completed, available, recentClaims };
}

export default async function NgoDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ngo") redirect("/login");

  const stats = await getNgoStats(session.user.id);
  const firstName = session.user.name?.split(" ")[0] ?? "there";
  const totalPickups = stats.claimed + stats.completed;

  const statusColors: Record<string, string> = {
    available: "bg-green-100 text-green-700",
    claimed:   "bg-blue-100 text-blue-700",
    completed: "bg-gray-100 text-gray-600",
    expired:   "bg-red-100 text-red-600",
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Welcome, {firstName} 🤝
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Find and claim surplus food available near you
          </p>
        </div>
        <Link
          href="/dashboard/ngo/browse"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          <Search className="w-4 h-4" />
          Browse Available Food
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Available Now"
          value={stats.available}
          subtitle="Ready to claim"
          icon="Package"
          color="green"
        />
        <StatCard
          title="Active Claims"
          value={stats.claimed}
          subtitle="Pending pickup"
          icon="Clock"
          color="orange"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          subtitle="Successfully received"
          icon="CheckCircle"
          color="blue"
        />
        <StatCard
          title="Total Pickups"
          value={totalPickups}
          subtitle="All time"
          icon="Leaf"
          color="purple"
          trend={totalPickups > 0 ? { value: Math.round((stats.completed / totalPickups) * 100), label: "completion rate" } : undefined}
        />
      </div>

      {/* Impact callout */}
      {stats.completed > 0 && (
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Leaf className="w-5 h-5 text-orange-200" />
            <span className="text-sm font-medium text-orange-100">Community Impact</span>
          </div>
          <p className="text-3xl font-extrabold">{stats.completed * 15}+ meals distributed</p>
          <p className="mt-1 text-orange-100/80 text-sm">
            Across {stats.completed} successful pickup{stats.completed !== 1 ? "s" : ""}
          </p>
        </div>
      )}

      {/* Available food quick preview */}
      {stats.available > 0 && (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-green-800">
                🔔 {stats.available} listing{stats.available !== 1 ? "s" : ""} available right now
              </p>
              <p className="text-xs text-green-600 mt-0.5">
                Claim before they expire
              </p>
            </div>
            <Link
              href="/dashboard/ngo/browse"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 hover:text-green-800 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Recent claims */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Recent Claims</h2>
          <Link
            href="/dashboard/ngo/claimed"
            className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recentClaims.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-orange-300" />
            </div>
            <h3 className="text-base font-semibold text-gray-800">No claims yet</h3>
            <p className="mt-1 text-sm text-gray-400">
              Browse available food listings and claim what you need
            </p>
            <Link
              href="/dashboard/ngo/browse"
              className="mt-4 inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors"
            >
              <Search className="w-4 h-4" />
              Browse Now
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {["Food", "Quantity", "Donor", "Claimed On", "Status"].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recentClaims.map((l) => (
                    <tr key={l._id.toString()} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-gray-800 max-w-[180px] truncate">{l.title}</td>
                      <td className="px-5 py-3.5 text-gray-500">{l.quantity} {l.unit}</td>
                      <td className="px-5 py-3.5 text-gray-500">{l.donorName}</td>
                      <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                        {l.claimedAt
                          ? new Date(l.claimedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusColors[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
