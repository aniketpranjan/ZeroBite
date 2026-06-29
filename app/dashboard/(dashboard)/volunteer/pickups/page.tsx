import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import Pickup from "@/models/Pickup";
import User from "@/models/User";
import VolunteerPickupBoard from "./VolunteerPickupBoard";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Pickups — ZeroBite" };

export default async function VolunteerPickupsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "volunteer") redirect("/login");

  await connectDB();

  const [availableListings, myPickups] = await Promise.all([
    Listing.find({ status: { $in: ["available", "claimed"] }, expiresAt: { $gt: new Date() } })
      .sort({ createdAt: -1 }).limit(30).lean(),
    Pickup.find({ volunteerId: session.user.id }).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  // For "claimed" listings, fetch the NGO's address so volunteer knows where to deliver
  const ngoIds = availableListings
    .filter(l => l.claimedBy)
    .map(l => l.claimedBy!);

  const ngoUsers = ngoIds.length > 0
    ? await User.find({ _id: { $in: ngoIds } }).lean()
    : [];

  const ngoMap: Record<string, { name: string; address: string; city: string; phone: string }> = {};
  ngoUsers.forEach(u => {
    ngoMap[u._id.toString()] = {
      name:    u.organizationName || u.name,
      address: u.address ?? "",
      city:    u.city    ?? "",
      phone:   u.phone   ?? "",
    };
  });

  const serialisedListings = availableListings.map(l => ({
    id:           l._id.toString(),
    title:        l.title,
    category:     l.category,
    quantity:     l.quantity,
    unit:         l.unit,
    isVeg:        l.isVeg ?? true,
    // Pickup location (donor)
    pickupAddress:l.pickupAddress,
    city:         l.city,
    donorName:    l.donorName,
    expiresAt:    l.expiresAt.toISOString(),
    status:       l.status,
    // Delivery destination (NGO) — only populated when status = "claimed"
    ngo: l.claimedBy && ngoMap[l.claimedBy.toString()]
      ? ngoMap[l.claimedBy.toString()]
      : null,
  }));

  const serialisedPickups = myPickups.map(p => ({
    id:                  p._id.toString(),
    listingId:           p.listingId.toString(),
    listingTitle:        p.listingTitle,
    donorName:           p.donorName,
    status:              p.status,
    pickupToken:         p.pickupToken,
    otpVerified:         p.otpVerified,
    deliveryOtpVerified: p.deliveryOtpVerified,
    createdAt:           p.createdAt.toISOString(),
    pickedUpAt:          p.pickedUpAt?.toISOString()  ?? null,
    deliveredAt:         p.deliveredAt?.toISOString() ?? null,
    // NGO delivery address stored on pickup creation
    ngoName:    p.ngoName    ?? null,
    ngoAddress: p.ngoAddress ?? null,
    ngoCity:    p.ngoCity    ?? null,
    ngoPhone:   p.ngoPhone   ?? null,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Pickups</h1>
        <p className="mt-1 text-sm text-gray-500">Reserve food for pickup and track your deliveries</p>
      </div>
      <VolunteerPickupBoard availableListings={serialisedListings} myPickups={serialisedPickups} />
    </div>
  );
}
