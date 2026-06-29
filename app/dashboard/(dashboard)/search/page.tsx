import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import SearchListings from "./SearchListings";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Search Food — ZeroBite" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sp = await searchParams;
  await connectDB();

  // Build server-side filter from URL params
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: Record<string, any> = {
    status: { $in: ["available", "claimed"] },
    expiresAt: { $gt: new Date() },
  };

  if (sp.q)        filter.$text = { $search: sp.q };
  if (sp.category) filter.category = sp.category;
  if (sp.city)     filter.city     = sp.city.toLowerCase();
  if (sp.isVeg === "true")  filter.isVeg = true;
  if (sp.isVeg === "false") filter.isVeg = false;

  const listings = await Listing.find(filter)
    .sort({ expiresAt: 1 })
    .limit(60)
    .lean();

  const cities = await Listing.distinct("city", { status: "available", expiresAt: { $gt: new Date() } });

  const serialised = listings.map(l => ({
    id:            l._id.toString(),
    title:         l.title,
    description:   l.description,
    category:      l.category,
    isVeg:         l.isVeg ?? true,
    quantity:      l.quantity,
    unit:          l.unit,
    numberOfMeals: l.numberOfMeals ?? 0,
    pickupAddress: l.pickupAddress,
    city:          l.city,
    donorName:     l.donorName,
    expiresAt:     l.expiresAt.toISOString(),
    status:        l.status,
    images:        l.images ?? [],
    aiAnalysis:    l.aiAnalysis
      ? { freshnessPercentage: l.aiAnalysis.freshnessPercentage, visibleSpoilage: l.aiAnalysis.visibleSpoilage }
      : null,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Search Food</h1>
        <p className="mt-1 text-sm text-gray-500">Find surplus food by name, category, location, and more</p>
      </div>
      <SearchListings
        listings={serialised}
        cities={cities}
        initialQ={sp.q ?? ""}
        initialCategory={sp.category ?? "all"}
        initialCity={sp.city ?? "all"}
        initialIsVeg={sp.isVeg ?? "all"}
        role={session.user.role}
      />
    </div>
  );
}
