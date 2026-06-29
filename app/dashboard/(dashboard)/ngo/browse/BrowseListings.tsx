"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin, Clock, Package, Search,
  CheckCircle2, AlertCircle, Filter, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  isVeg: boolean;
  quantity: number;
  unit: string;
  expiresAt: string;
  pickupAddress: string;
  city: string;
  donorName: string;
  notes: string | null;
  images: string[];
  createdAt: string;
  aiAnalysis?: {
    freshnessPercentage: number;
    estimatedSafeHours:  number;
    confidenceScore:     number;
    visibleSpoilage:     boolean;
    allergens:           string[];
  } | null;
};

const categoryEmoji: Record<string, string> = {
  cooked: "🍛", raw: "🥩", packaged: "📦",
  dairy: "🥛", bakery: "🥖", fruits_vegetables: "🥦", other: "📋",
};

const categoryColors: Record<string, string> = {
  cooked:           "bg-orange-50 text-orange-700 border-orange-100",
  raw:              "bg-red-50 text-red-700 border-red-100",
  packaged:         "bg-blue-50 text-blue-700 border-blue-100",
  dairy:            "bg-yellow-50 text-yellow-700 border-yellow-100",
  bakery:           "bg-amber-50 text-amber-700 border-amber-100",
  fruits_vegetables:"bg-green-50 text-green-700 border-green-100",
  other:            "bg-gray-50 text-gray-700 border-gray-100",
};

function timeLeft(expiresAt: string): { label: string; urgent: boolean } {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return { label: "Expired", urgent: true };
  const hours = Math.floor(diff / 3_600_000);
  const mins  = Math.floor((diff % 3_600_000) / 60_000);
  if (hours < 1)  return { label: `${mins}m left`,          urgent: true };
  if (hours < 3)  return { label: `${hours}h ${mins}m left`,urgent: true };
  if (hours < 24) return { label: `${hours}h left`,          urgent: false };
  return { label: `${Math.floor(hours / 24)}d left`,         urgent: false };
}

const PAGE_SIZE = 9;

export default function BrowseListings({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { success, error: toastError } = useToast();

  const [claimingId, setClaimingId]   = useState<string | null>(null);
  const [claimedIds, setClaimedIds]   = useState<Set<string>>(new Set());
  const [search, setSearch]           = useState("");
  const [cityFilter, setCityFilter]   = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage]               = useState(1);

  // Derive unique cities from listing data
  const cities = Array.from(new Set(listings.map((l) => l.city))).sort();

  // Filter pipeline
  const filtered = listings.filter((l) => {
    if (claimedIds.has(l.id)) return false;
    if (cityFilter !== "all" && l.city !== cityFilter) return false;
    if (categoryFilter !== "all" && l.category !== categoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        l.title.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.donorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Reset to page 1 on any filter change
  const handleSearch = (v: string) => { setSearch(v); setPage(1); };
  const handleCity   = (v: string) => { setCityFilter(v); setPage(1); };
  const handleCat    = (v: string) => { setCategoryFilter(v); setPage(1); };

  const handleClaim = async (id: string, title: string) => {
    setClaimingId(id);
    try {
      const res  = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: id }),
      });
      const json = await res.json();
      if (!res.ok) {
        toastError(json.error ?? "Failed to claim listing");
      } else {
        setClaimedIds((prev) => new Set([...prev, id]));
        success(`"${title}" claimed! Head to My Claims to track pickup.`);
        startTransition(() => router.refresh());
      }
    } catch {
      toastError("Network error — please try again");
    } finally {
      setClaimingId(null);
    }
  };

  const hasFilters = search || cityFilter !== "all" || categoryFilter !== "all";

  return (
    <div className="space-y-5">
      {/* ── Filter bar ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search food, city, donor…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
          />
        </div>

        {/* City filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          <select
            value={cityFilter}
            onChange={(e) => handleCity(e.target.value)}
            className="h-11 pl-8 pr-8 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none cursor-pointer"
          >
            <option value="all">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </div>

        {/* Category filter */}
        <select
          value={categoryFilter}
          onChange={(e) => handleCat(e.target.value)}
          className="h-11 px-4 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
        >
          <option value="all">All categories</option>
          {Object.entries(categoryEmoji).map(([val, emoji]) => (
            <option key={val} value={val}>{emoji} {val.replace("_", " ")}</option>
          ))}
        </select>

        {/* Clear filters */}
        {hasFilters && (
          <button
            onClick={() => { setSearch(""); setCityFilter("all"); setCategoryFilter("all"); setPage(1); }}
            className="flex items-center gap-1.5 h-11 px-3 rounded-xl border border-gray-200 text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Results count */}
      <p className="text-xs text-gray-400">
        {filtered.length} listing{filtered.length !== 1 ? "s" : ""} found
        {hasFilters && " (filtered)"}
      </p>

      {/* ── Grid ───────────────────────────────────────────────────── */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center">
          <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">
            {hasFilters
              ? "No listings match your filters — try adjusting them"
              : "No food available right now — check back soon"}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginated.map((listing) => {
            const { label: timeLabel, urgent } = timeLeft(listing.expiresAt);
            const catColor = categoryColors[listing.category] ?? categoryColors.other;
            const isClaiming = claimingId === listing.id;

            return (
              <div
                key={listing.id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* Image */}
                {listing.images?.[0] && (
                  <div className="h-36 w-full overflow-hidden bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1">
                  {/* Category badge + time */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border", catColor)}>
                        {categoryEmoji[listing.category] ?? "📋"}
                        <span className="capitalize">{listing.category.replace("_", " ")}</span>
                      </span>
                      <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full",
                        listing.isVeg ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
                        {listing.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}
                      </span>
                    </div>
                    <span className={cn("text-xs font-semibold flex items-center gap-1 flex-shrink-0", urgent ? "text-red-600" : "text-gray-500")}>
                      <Clock className="w-3 h-3" />
                      {timeLabel}
                    </span>
                  </div>

                  {/* AI freshness badge */}
                  {listing.aiAnalysis && (
                    <div className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-1.5 mb-3 text-xs font-semibold",
                      listing.aiAnalysis.freshnessPercentage >= 70
                        ? "bg-green-50 text-green-700"
                        : listing.aiAnalysis.freshnessPercentage >= 40
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                    )}>
                      <span>✨ AI Freshness</span>
                      <span className="ml-auto font-bold">
                        {listing.aiAnalysis.freshnessPercentage}%
                      </span>
                      {listing.aiAnalysis.visibleSpoilage && (
                        <span className="ml-1 text-red-600" title="Spoilage detected">⚠</span>
                      )}
                    </div>
                  )}

                  <h3 className="text-sm font-bold text-gray-900 leading-tight">{listing.title}</h3>
                  <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-2">{listing.description}</p>

                  <div className="mt-3 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Package className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span className="font-medium">{listing.quantity} {listing.unit}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-gray-600">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{listing.pickupAddress}, <span className="capitalize">{listing.city}</span></span>
                    </div>
                    <p className="text-xs text-gray-400">
                      By <span className="text-gray-600 font-medium">{listing.donorName}</span>
                    </p>
                    {listing.notes && (
                      <p className="text-xs text-gray-400 italic line-clamp-1">Note: {listing.notes}</p>
                    )}
                  </div>

                  <Button
                    onClick={() => handleClaim(listing.id, listing.title)}
                    isLoading={isClaiming}
                    disabled={!!claimingId || isPending}
                    size="sm"
                    className="mt-4 w-full"
                  >
                    {!isClaiming && <CheckCircle2 className="w-3.5 h-3.5" />}
                    Claim This Food
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Pagination ─────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((n) => n === 1 || n === totalPages || Math.abs(n - currentPage) <= 1)
              .reduce<(number | "…")[]>((acc, n, i, arr) => {
                if (i > 0 && n - (arr[i - 1] as number) > 1) acc.push("…");
                acc.push(n);
                return acc;
              }, [])
              .map((item, i) =>
                item === "…" ? (
                  <span key={`ellipsis-${i}`} className="h-8 px-2 flex items-center text-xs text-gray-400">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item as number)}
                    className={cn(
                      "h-8 w-8 rounded-lg text-xs font-semibold transition-colors",
                      currentPage === item
                        ? "bg-green-600 text-white"
                        : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                    )}
                  >
                    {item}
                  </button>
                )
              )}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
