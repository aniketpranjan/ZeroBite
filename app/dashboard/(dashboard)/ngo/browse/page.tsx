import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import BrowseListings from "./BrowseListings";

export default async function BrowsePage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ngo") redirect("/login");

  await connectDB();
  const listings = await Listing.find({
    status: "available",
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();

  const serialised = listings.map((l) => ({
    id:           l._id.toString(),
    title:        l.title,
    description:  l.description,
    category:     l.category,
    isVeg:        l.isVeg ?? true,
    quantity:     l.quantity,
    unit:         l.unit,
    expiresAt:    l.expiresAt.toISOString(),
    pickupAddress:l.pickupAddress,
    city:         l.city,
    donorName:    l.donorName,
    notes:        l.notes ?? null,
    images:       l.images ?? [],
    createdAt:    l.createdAt.toISOString(),
    aiAnalysis: l.aiAnalysis
      ? {
          freshnessPercentage: l.aiAnalysis.freshnessPercentage,
          estimatedSafeHours:  l.aiAnalysis.estimatedSafeHours,
          confidenceScore:     l.aiAnalysis.confidenceScore,
          visibleSpoilage:     l.aiAnalysis.visibleSpoilage,
          allergens:           l.aiAnalysis.allergens ?? [],
        }
      : null,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Browse Available Food</h1>
        <p className="mt-1 text-sm text-gray-500">
          {serialised.length} listing{serialised.length !== 1 ? "s" : ""} available right now
        </p>
      </div>
      <BrowseListings listings={serialised} />
    </div>
  );
}
