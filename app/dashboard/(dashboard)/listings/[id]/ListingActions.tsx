"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, CheckCircle, HandshakeIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type ListingData = {
  id: string;
  status: string;
  title: string;
};

interface Props {
  listing: ListingData;
  isOwner: boolean;
  isNgo: boolean;
  isAdmin: boolean;
  isClaimer: boolean;
  backHref: string;
}

export default function ListingActions({ listing, isOwner, isNgo, isAdmin, isClaimer, backHref }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [localStatus, setLocalStatus] = useState(listing.status);

  const handleClaim = async () => {
    setLoading("claim");
    setError("");
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: listing.id }),
    });
    const json = await res.json();
    if (res.ok) {
      setLocalStatus("claimed");
      startTransition(() => router.refresh());
    } else {
      setError(json.error ?? "Failed to claim");
    }
    setLoading(null);
  };

  const handleComplete = async () => {
    setLoading("complete");
    setError("");
    const res = await fetch("/api/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: listing.id }),
    });
    const json = await res.json();
    if (res.ok) {
      setLocalStatus("completed");
      startTransition(() => router.refresh());
    } else {
      setError(json.error ?? "Failed to mark complete");
    }
    setLoading(null);
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setLoading("delete");
    setError("");
    const res = await fetch(`/api/listings/${listing.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push(backHref);
      router.refresh();
    } else {
      const json = await res.json();
      setError(json.error ?? "Failed to delete");
      setLoading(null);
    }
  };

  const canClaim  = isNgo && localStatus === "available";
  const canComplete = (isClaimer || isOwner || isAdmin) && localStatus === "claimed";
  const canDelete = (isOwner && localStatus === "available") || isAdmin;

  if (!canClaim && !canComplete && !canDelete) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {canClaim && (
          <Button onClick={handleClaim} isLoading={loading === "claim"} disabled={!!loading || isPending}>
            <HandshakeIcon className="w-4 h-4" />
            Claim This Food
          </Button>
        )}

        {canComplete && (
          <Button
            variant="outline"
            onClick={handleComplete}
            isLoading={loading === "complete"}
            disabled={!!loading || isPending}
            className="border-green-500 text-green-700 hover:bg-green-50"
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Collected
          </Button>
        )}

        {canDelete && (
          <Button
            variant="destructive"
            onClick={handleDelete}
            isLoading={loading === "delete"}
            disabled={!!loading || isPending}
          >
            <Trash2 className="w-4 h-4" />
            Delete Listing
          </Button>
        )}
      </div>
    </div>
  );
}
