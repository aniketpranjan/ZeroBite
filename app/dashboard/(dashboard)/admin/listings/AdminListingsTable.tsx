"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Listing = {
  id: string;
  title: string;
  donorName: string;
  quantity: number;
  unit: string;
  city: string;
  expiresAt: string;
  status: string;
};

const statusColors: Record<string, string> = {
  available: "bg-green-100 text-green-700",
  claimed:   "bg-blue-100 text-blue-700",
  completed: "bg-gray-100 text-gray-600",
  expired:   "bg-red-100 text-red-600",
};

export default function AdminListingsTable({ listings: initial }: { listings: Listing[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [listings, setListings] = useState(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete listing "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setListings((prev) => prev.filter((l) => l.id !== id));
        startTransition(() => router.refresh());
      } else {
        const json = await res.json();
        setError(json.error ?? "Failed to delete listing");
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Title", "Donor", "Qty", "City", "Expires", "Status", ""].map((h, i) => (
                  <th key={i} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {listings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400">
                    No listings yet
                  </td>
                </tr>
              ) : (
                listings.map((l) => (
                  <tr key={l.id} className={cn("hover:bg-gray-50 transition-colors", deletingId === l.id && "opacity-50")}>
                    <td className="px-5 py-3.5 font-medium text-gray-800 max-w-[200px] truncate">{l.title}</td>
                    <td className="px-5 py-3.5 text-gray-500 max-w-[130px] truncate">{l.donorName}</td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">{l.quantity} {l.unit}</td>
                    <td className="px-5 py-3.5 text-gray-500 capitalize">{l.city}</td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                      {new Date(l.expiresAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize", statusColors[l.status] ?? "bg-gray-100 text-gray-600")}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleDelete(l.id, l.title)}
                        disabled={!!deletingId || isPending}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                        aria-label={`Delete listing ${l.title}`}
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
