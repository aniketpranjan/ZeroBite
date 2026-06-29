import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import StatCard from "@/components/dashboard/StatCard";
import {
  PlusCircle,
  Package,
  CheckCircle,
  Clock,
  ArrowRight,
  Leaf,
} from "lucide-react";

async function getDonorStats(donorId: string) {
  await connectDB();
  const [total, available, claimed, completed] = await Promise.all([
    Listing.countDocuments({ donorId }),
    Listing.countDocuments({ donorId, status: "available" }),
    Listing.countDocuments({ donorId, status: "claimed" }),
    Listing.countDocuments({ donorId, status: "completed" }),
  ]);
  const recent = await Listing.find({ donorId })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  return { total, available, claimed, completed, recent };
}

export default async function DonorDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "donor") redirect("/login");

  const stats = await getDonorStats(session.user.id);
  const firstName = session.user.name?.split(" ")[0] ?? "there";

  const statusColors: Record<string, string> = {
    available: "bg-green-100 text-green-700",
    claimed: "bg-blue-100 text-blue-700",
    completed: "bg-gray-100 text-gray-600",
    expired: "bg-red-100 text-red-600",
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Good day, {firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s your food donation summary
          </p>
        </div>
        <Link
          href="/dashboard/donor/new"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Post Surplus Food
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Listings"
          value={stats.total}
          subtitle="All time"
          icon="Package"
          color="blue"
        />
        <StatCard
          title="Available Now"
          value={stats.available}
          subtitle="Waiting for NGO"
          icon="Clock"
          color="orange"
        />
        <StatCard
          title="Claimed"
          value={stats.claimed}
          subtitle="NGO collecting"
          icon="Leaf"
          color="green"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          subtitle="Successfully distributed"
          icon="CheckCircle"
          color="purple"
          trend={stats.total > 0 ? { value: Math.round((stats.completed / stats.total) * 100), label: "success rate" } : undefined}
        />
      </div>

      {/* Impact callout */}
      {stats.completed > 0 && (
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Leaf className="w-5 h-5 text-green-200" />
            <span className="text-sm font-medium text-green-100">Your Impact</span>
          </div>
          <p className="text-3xl font-extrabold">{stats.completed} donations completed</p>
          <p className="mt-1 text-green-100/80 text-sm">
            Estimated {stats.completed * 15}+ meals distributed to communities in need
          </p>
        </div>
      )}

      {/* Recent listings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Recent Listings</h2>
          <Link
            href="/dashboard/donor/listings"
            className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recent.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-7 h-7 text-green-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-800">No listings yet</h3>
            <p className="mt-1 text-sm text-gray-400">
              Post your first surplus food listing to get started
            </p>
            <Link
              href="/dashboard/donor/new"
              className="mt-4 inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Post Food Now
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Title</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 hidden sm:table-cell">Qty</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 hidden md:table-cell">Expires</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recent.map((l) => (
                    <tr key={l._id.toString()} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-gray-800 max-w-xs truncate">{l.title}</td>
                      <td className="px-5 py-3.5 text-gray-500 hidden sm:table-cell">{l.quantity} {l.unit}</td>
                      <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell">
                        {new Date(l.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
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
