import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import EditListingForm from "./EditListingForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit Listing — ZeroBite" };

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "donor") redirect("/login");

  const { id } = await params;
  await connectDB();

  const listing = await Listing.findById(id).lean();
  if (!listing) notFound();

  // Only the owner can edit
  if (listing.donorId.toString() !== session.user.id) redirect("/dashboard/donor/listings");

  // Can't edit a claimed listing
  if (listing.status !== "available") redirect("/dashboard/donor/listings");

  const serialised = {
    id:            listing._id.toString(),
    title:         listing.title,
    description:   listing.description,
    category:      listing.category,
    quantity:      listing.quantity,
    unit:          listing.unit,
    expiresAt:     listing.expiresAt.toISOString(),
    pickupAddress: listing.pickupAddress,
    city:          listing.city,
    notes:         listing.notes ?? null,
    images:        listing.images ?? [],
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Edit Listing</h1>
        <p className="mt-1 text-sm text-gray-500">Update your food listing details</p>
      </div>
      <EditListingForm listing={serialised} />
    </div>
  );
}
