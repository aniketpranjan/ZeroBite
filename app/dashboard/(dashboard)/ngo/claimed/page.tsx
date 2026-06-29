import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import Pickup from "@/models/Pickup";
import ClaimedListings from "./ClaimedListings";

export default async function ClaimedPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ngo") redirect("/login");

  await connectDB();

  const listings = await Listing.find({ claimedBy: session.user.id })
    .sort({ claimedAt: -1 })
    .limit(50)
    .lean();

  // Fetch pickups for all claimed listings so we can show the delivery OTP to the NGO.
  // deliveryOtpPlain is select:false by default — explicitly select it here for NGO only.
  const listingIds = listings.map(l => l._id);
  const pickups = await Pickup.find({ listingId: { $in: listingIds } })
    .select("+deliveryOtpPlain")
    .lean();

  // Map: listingId → pickup info (delivery OTP + volunteer name + status)
  const pickupMap: Record<string, {
    volunteerName: string;
    status: string;
    deliveryOtp: string | null;
    deliveryOtpVerified: boolean;
  }> = {};

  pickups.forEach(p => {
    pickupMap[p.listingId.toString()] = {
      volunteerName:       p.volunteerName,
      status:              p.status,
      // Only expose delivery OTP when volunteer is en-route (picked_up) and not yet verified
      deliveryOtp:         p.status === "picked_up" && !p.deliveryOtpVerified
        ? p.deliveryOtpPlain ?? null
        : null,
      deliveryOtpVerified: p.deliveryOtpVerified,
    };
  });

  const serialised = listings.map(l => ({
    id:           l._id.toString(),
    title:        l.title,
    quantity:     l.quantity,
    unit:         l.unit,
    donorName:    l.donorName,
    pickupAddress:l.pickupAddress,
    city:         l.city,
    status:       l.status,
    claimedAt:    l.claimedAt?.toISOString()   ?? null,
    completedAt:  l.completedAt?.toISOString() ?? null,
    expiresAt:    l.expiresAt.toISOString(),
    pickup:       pickupMap[l._id.toString()] ?? null,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">My Claims</h1>
        <p className="mt-1 text-sm text-gray-500">
          {serialised.length} total claim{serialised.length !== 1 ? "s" : ""}
        </p>
      </div>
      <ClaimedListings listings={serialised} />
    </div>
  );
}
