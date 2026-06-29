import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import { PlusCircle } from "lucide-react";
import DonorListingsTable from "./DonorListingsTable";

export default async function DonorListingsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "donor") redirect("/login");

  await connectDB();
  const listings = await Listing.find({ donorId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  const serialised = listings.map((l) => ({
    id:        l._id.toString(),
    title:     l.title,
    category:  l.category,
    quantity:  l.quantity,
    unit:      l.unit,
    city:      l.city,
    expiresAt: l.expiresAt.toISOString(),
    status:    l.status,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">My Listings</h1>
          <p className="mt-1 text-sm text-gray-500">
            {listings.length} total listing{listings.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/dashboard/donor/new"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center">
          <p className="text-gray-400 text-sm">You haven&apos;t posted any listings yet.</p>
          <Link
            href="/dashboard/donor/new"
            className="mt-4 inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Post Your First Listing
          </Link>
        </div>
      ) : (
        <DonorListingsTable listings={serialised} />
      )}
    </div>
  );
}
