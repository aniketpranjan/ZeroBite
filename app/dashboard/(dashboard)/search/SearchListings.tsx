"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, X, Clock, MapPin, Package, Leaf, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type Listing = {
  id: string; title: string; description: string;
  category: string; isVeg: boolean; quantity: number; unit: string;
  numberOfMeals: number; pickupAddress: string; city: string;
  donorName: string; expiresAt: string; status: string;
  images: string[];
  aiAnalysis: { freshnessPercentage: number; visibleSpoilage: boolean } | null;
};

const categoryEmoji: Record<string, string> = {
  cooked:"🍛", raw:"🥩", packaged:"📦", dairy:"🥛",
  bakery:"🥖", fruits_vegetables:"🥦", other:"📋",
};

const categories = [
  { value:"all", label:"All Categories" },
  { value:"cooked", label:"🍛 Cooked Food" },
  { value:"raw", label:"🥩 Raw Ingredients" },
  { value:"packaged", label:"📦 Packaged" },
  { value:"dairy", label:"🥛 Dairy" },
  { value:"bakery", label:"🥖 Bakery" },
  { value:"fruits_vegetables", label:"🥦 Fruits & Veg" },
  { value:"other", label:"📋 Other" },
];

function timeLeft(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return { label: "Expired", urgent: true };
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (h < 1)  return { label: `${m}m left`, urgent: true };
  if (h < 3)  return { label: `${h}h ${m}m`, urgent: true };
  if (h < 24) return { label: `${h}h left`, urgent: false };
  return { label: `${Math.floor(h/24)}d left`, urgent: false };
}

const PAGE_SIZE = 12;

export default function SearchListings({
  listings: initial, cities,
  initialQ, initialCategory, initialCity, initialIsVeg, role,
}: {
  listings: Listing[];
  cities: string[];
  initialQ: string;
  initialCategory: string;
  initialCity: string;
  initialIsVeg: string;
  role: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { success, error: toastError } = useToast();

  const [q, setQ]               = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity]         = useState(initialCity);
  const [isVeg, setIsVeg]       = useState(initialIsVeg);
  const [minFresh, setMinFresh] = useState(0);
  const [page, setPage]         = useState(1);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimedIds, setClaimedIds] = useState<Set<string>>(new Set());

  // Client-side filter (server already pre-filtered by URL params)
  const filtered = initial.filter(l => {
    if (claimedIds.has(l.id)) return false;
    if (q && !l.title.toLowerCase().includes(q.toLowerCase()) &&
        !l.description.toLowerCase().includes(q.toLowerCase()) &&
        !l.city.toLowerCase().includes(q.toLowerCase())) return false;
    if (category !== "all" && l.category !== category) return false;
    if (city !== "all" && l.city !== city) return false;
    if (isVeg === "true"  && !l.isVeg) return false;
    if (isVeg === "false" &&  l.isVeg) return false;
    if (minFresh > 0 && (l.aiAnalysis?.freshnessPercentage ?? 100) < minFresh) return false;
    return true;
  });

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated   = filtered.slice((currentPage-1)*PAGE_SIZE, currentPage*PAGE_SIZE);

  const hasFilters = q || category !== "all" || city !== "all" || isVeg !== "all" || minFresh > 0;

  const clearAll = () => {
    setQ(""); setCategory("all"); setCity("all");
    setIsVeg("all"); setMinFresh(0); setPage(1);
  };

  const handleClaim = async (id: string, title: string) => {
    setClaimingId(id);
    const res  = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: id }),
    });
    const json = await res.json();
    setClaimingId(null);
    if (res.ok) {
      setClaimedIds(prev => new Set([...prev, id]));
      success(`"${title}" claimed successfully!`);
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Failed to claim");
    }
  };

  const handleReserve = async (id: string, title: string) => {
    setClaimingId(id);
    const res  = await fetch("/api/pickups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: id }),
    });
    const json = await res.json();
    setClaimingId(null);
    if (res.ok) {
      setClaimedIds(prev => new Set([...prev, id]));
      success(`Pickup reserved for "${title}"!`);
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Failed to reserve");
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="search" placeholder="Search food name, city, description…"
            value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" />
        </div>

        {/* Filter row */}
        <div className="flex flex-wrap gap-2">
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
            className="h-9 px-3 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer">
            {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>

          <select value={city} onChange={e => { setCity(e.target.value); setPage(1); }}
            className="h-9 px-3 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer">
            <option value="all">All Cities</option>
            {cities.map(c => <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
          </select>

          <select value={isVeg} onChange={e => { setIsVeg(e.target.value); setPage(1); }}
            className="h-9 px-3 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer">
            <option value="all">Veg & Non-Veg</option>
            <option value="true">🟢 Veg Only</option>
            <option value="false">🔴 Non-Veg</option>
          </select>

          {/* Freshness slider */}
          <div className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-200 bg-white">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-500 whitespace-nowrap">Min freshness:</span>
            <input type="range" min="0" max="100" step="10" value={minFresh}
              onChange={e => { setMinFresh(parseInt(e.target.value)); setPage(1); }}
              className="w-20 accent-green-600" />
            <span className="text-xs font-semibold text-gray-700 w-8">{minFresh}%</span>
          </div>

          {hasFilters && (
            <button onClick={clearAll} className="h-9 px-3 rounded-lg border border-gray-200 text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-50 flex items-center gap-1.5 transition-colors">
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        <p className="text-xs text-gray-400">
          <span className="font-semibold text-gray-700">{filtered.length}</span> listing{filtered.length !== 1 ? "s" : ""} found
          {hasFilters && " (filtered)"}
        </p>
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center">
          <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">
            {hasFilters ? "No listings match your filters" : "No food available right now"}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginated.map(l => {
            const { label, urgent } = timeLeft(l.expiresAt);
            const isClaiming = claimingId === l.id;
            return (
              <div key={l.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                {l.images[0] && (
                  <div className="h-36 bg-gray-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.images[0]} alt={l.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4 flex flex-col flex-1 space-y-2">
                  {/* Badges row */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", l.isVeg ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
                      {l.isVeg ? "🟢" : "🔴"} {l.isVeg ? "Veg" : "Non-Veg"}
                    </span>
                    <span className="text-xs text-gray-500">{categoryEmoji[l.category] ?? "📋"} {l.category.replace("_"," ")}</span>
                    {l.aiAnalysis && (
                      <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full ml-auto",
                        l.aiAnalysis.freshnessPercentage >= 70 ? "bg-green-50 text-green-700" :
                        l.aiAnalysis.freshnessPercentage >= 40 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700")}>
                        ✨ {l.aiAnalysis.freshnessPercentage}%
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-gray-900">{l.title}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 flex-1">{l.description}</p>

                  <div className="text-xs text-gray-500 space-y-1">
                    <p className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-gray-400" />{l.quantity} {l.unit}{l.numberOfMeals > 0 && ` · ~${l.numberOfMeals} meals`}</p>
                    <p className="flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />{l.pickupAddress}, <span className="capitalize">{l.city}</span></p>
                    <p className={cn("flex items-center gap-1.5 font-medium", urgent ? "text-red-600" : "text-gray-500")}>
                      <Clock className="w-3.5 h-3.5" />{label}
                    </p>
                  </div>

                  {l.aiAnalysis?.visibleSpoilage && (
                    <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 rounded-lg px-2.5 py-1.5">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> Spoilage detected by AI
                    </div>
                  )}

                  {role === "ngo" && (
                    <Button size="sm" className="w-full mt-1"
                      onClick={() => handleClaim(l.id, l.title)}
                      isLoading={isClaiming} disabled={!!claimingId || isPending}>
                      Claim Food
                    </Button>
                  )}
                  {role === "volunteer" && (
                    <Button size="sm" variant="outline" className="w-full mt-1"
                      onClick={() => handleReserve(l.id, l.title)}
                      isLoading={isClaiming} disabled={!!claimingId || isPending}>
                      Reserve Pickup
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">
            {(currentPage-1)*PAGE_SIZE+1}–{Math.min(currentPage*PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={currentPage===1}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">← Prev</button>
            {Array.from({length:totalPages},(_,i)=>i+1).filter(n=>n===1||n===totalPages||Math.abs(n-currentPage)<=1).reduce<(number|"…")[]>((acc,n,i,arr)=>{
              if(i>0&&n-(arr[i-1] as number)>1)acc.push("…");acc.push(n);return acc;
            },[]).map((item,i)=>
              item==="…"?<span key={`e${i}`} className="h-8 px-2 flex items-center text-xs text-gray-400">…</span>:
              <button key={item} onClick={()=>setPage(item as number)}
                className={cn("h-8 w-8 rounded-lg text-xs font-semibold transition-colors",
                  currentPage===item?"bg-green-600 text-white":"border border-gray-200 text-gray-600 hover:bg-gray-50")}>
                {item}
              </button>
            )}
            <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Next →</button>
          </div>
        </div>
      )}
    </div>
  );
}
