import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import {
  ArrowLeft, MapPin, Clock, Package, Tag,
  User, Calendar, CheckCircle, Info,
} from "lucide-react";
import ListingActions from "./ListingActions";
import { AIFreshnessCard } from "@/components/ui/ai-freshness-card";

const categoryLabels: Record<string, string> = {
  cooked: "🍛 Cooked Food",
  raw: "🥩 Raw Ingredients",
  packaged: "📦 Packaged / Sealed",
  dairy: "🥛 Dairy Products",
  bakery: "🥖 Bakery Items",
  fruits_vegetables: "🥦 Fruits & Vegetables",
  other: "📋 Other",
};

const statusConfig: Record<string, { label: string; color: string }> = {
  available: { label: "Available",  color: "bg-green-100 text-green-700" },
  claimed:   { label: "Claimed",    color: "bg-blue-100 text-blue-700" },
  completed: { label: "Completed",  color: "bg-gray-100 text-gray-600" },
  expired:   { label: "Expired",    color: "bg-red-100 text-red-600" },
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  await connectDB();

  const listing = await Listing.findById(id).lean();
  if (!listing) notFound();

  const isOwner = listing.donorId.toString() === session.user.id;
  const isNgo = session.user.role === "ngo";
  const isAdmin = session.user.role === "admin";
  const isClaimer = listing.claimedBy?.toString() === session.user.id;

  const backHref =
    session.user.role === "admin"
      ? "/dashboard/admin/listings"
      : session.user.role === "ngo"
        ? "/dashboard/ngo/browse"
        : "/dashboard/donor/listings";

  const status = statusConfig[listing.status] ?? statusConfig.available;
  const isExpired = listing.expiresAt < new Date();
  const timeUntil = listing.expiresAt.getTime() - Date.now();
  const hoursLeft = Math.floor(timeUntil / 3_600_000);
  const urgent = !isExpired && hoursLeft < 3;

  const serialised = {
    id: listing._id.toString(),
    title: listing.title,
    description: listing.description,
    category: listing.category,
    quantity: listing.quantity,
    unit: listing.unit,
    expiresAt: listing.expiresAt.toISOString(),
    pickupAddress: listing.pickupAddress,
    city: listing.city,
    donorName: listing.donorName,
    notes: listing.notes ?? null,
    status: listing.status,
    images: listing.images ?? [],
    createdAt: listing.createdAt.toISOString(),
    claimedAt: listing.claimedAt?.toISOString() ?? null,
    completedAt: listing.completedAt?.toISOString() ?? null,
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* Back */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </Link>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Images */}
        {listing.images && listing.images.length > 0 && (
          <div className="w-full h-56 bg-gray-100 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 space-y-5">
          {/* Title + status */}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-extrabold text-gray-900 leading-tight">
              {listing.title}
            </h1>
            <span className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full capitalize ${status.color}`}>
              {status.label}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p>

          {/* Details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Detail icon={Tag} label="Category" value={categoryLabels[listing.category] ?? listing.category} />
            <Detail icon={Package} label="Quantity" value={`${listing.quantity} ${listing.unit}`} />
            <Detail
              icon={Clock}
              label="Pickup Deadline"
              value={listing.expiresAt.toLocaleDateString("en-IN", {
                day: "numeric", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
              highlight={urgent ? "text-red-600" : isExpired ? "text-gray-400" : undefined}
            />
            <Detail icon={User} label="Donor" value={listing.donorName} />
            <Detail
              icon={MapPin}
              label="Pickup Address"
              value={`${listing.pickupAddress}, ${listing.city}`}
              className="sm:col-span-2"
            />
            {listing.notes && (
              <Detail icon={Info} label="Notes" value={listing.notes} className="sm:col-span-2" />
            )}
            <Detail
              icon={Calendar}
              label="Posted On"
              value={listing.createdAt.toLocaleDateString("en-IN", {
                day: "numeric", month: "short", year: "numeric",
              })}
            />
            {listing.claimedAt && (
              <Detail
                icon={CheckCircle}
                label="Claimed On"
                value={listing.claimedAt.toLocaleDateString("en-IN", {
                  day: "numeric", month: "short", year: "numeric",
                })}
              />
            )}
          </div>
        </div>
      </div>

      {/* AI Freshness Card — shown if donor ran Gemini analysis */}
      {listing.aiAnalysis && (
        <AIFreshnessCard
          result={{
            foodName:              listing.title,
            category:              listing.category as "cooked" | "raw" | "packaged" | "dairy" | "bakery" | "fruits_vegetables" | "other",
            isVeg:                 listing.isVeg ?? true,
            description:           listing.description,
            estimatedQuantity:     `${listing.quantity} ${listing.unit}`,
            freshnessPercentage:   listing.aiAnalysis.freshnessPercentage,
            estimatedSafeHours:    listing.aiAnalysis.estimatedSafeHours,
            confidenceScore:       listing.aiAnalysis.confidenceScore,
            storageRecommendation: listing.aiAnalysis.storageRecommendation,
            visibleSpoilage:       listing.aiAnalysis.visibleSpoilage,
            allergens:             listing.aiAnalysis.allergens ?? [],
          }}
        />
      )}

      {/* Actions — client component handles claim / complete / delete */}
      <ListingActions
        listing={serialised}
        isOwner={isOwner}
        isNgo={isNgo}
        isAdmin={isAdmin}
        isClaimer={isClaimer}
        backHref={backHref}
      />
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
  highlight,
  className,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  highlight?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-2.5 bg-gray-50 rounded-xl px-4 py-3 ${className ?? ""}`}>
      <Icon className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className={`text-sm font-semibold text-gray-800 mt-0.5 ${highlight ?? ""}`}>{value}</p>
      </div>
    </div>
  );
}
