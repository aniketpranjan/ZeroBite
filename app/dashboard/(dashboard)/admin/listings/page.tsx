import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import AdminListingsTable from "./AdminListingsTable";

export default async function AdminListingsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") redirect("/login");

  await connectDB();
  const listings = await Listing.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const counts = listings.reduce(
    (acc, l) => { acc[l.status] = (acc[l.status] ?? 0) + 1; return acc; },
    {} as Record<string, number>
  );

  const serialised = listings.map((l) => ({
    id: l._id.toString(),
    title: l.title,
    donorName: l.donorName,
    quantity: l.quantity,
    unit: l.unit,
    city: l.city,
    expiresAt: l.expiresAt.toISOString(),
    status: l.status,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">All Listings</h1>
        <p className="mt-1 text-sm text-gray-500">
          {listings.length} total &nbsp;·&nbsp;
          <span className="text-green-600">{counts.available ?? 0} available</span> &nbsp;·&nbsp;
          <span className="text-blue-600">{counts.claimed ?? 0} claimed</span> &nbsp;·&nbsp;
          <span className="text-gray-500">{counts.completed ?? 0} completed</span>
        </p>
      </div>
      <AdminListingsTable listings={serialised} />
    </div>
  );
}
