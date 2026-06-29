"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

type Listing = {
  id: string;
  title: string;
  category: string;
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

const PAGE_SIZE = 10;

export default function DonorListingsTable({ listings: initial }: { listings: Listing[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [listings, setListings] = useState(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { success, error: toastError } = useToast();

  const totalPages = Math.max(1, Math.ceil(listings.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = listings.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setListings((prev) => prev.filter((l) => l.id !== id));
        success(`"${title}" deleted.`);
        startTransition(() => router.refresh());
      } else {
        const json = await res.json();
        toastError(json.error ?? "Failed to delete listing");
      }
    } catch {
      toastError("Network error — please try again");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Title", "Category", "Qty", "City", "Expires", "Status", ""].map((h, i) => (
                  <th key={i} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400">
                    No listings yet
                  </td>
                </tr>
              ) : (
                paginated.map((l) => (
                  <tr
                    key={l.id}
                    className={cn(
                      "hover:bg-gray-50 transition-colors",
                      deletingId === l.id && "opacity-50"
                    )}
                  >
                    <td className="px-5 py-3.5 font-medium text-gray-800 max-w-[200px] truncate">
                      {l.title}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 capitalize">
                      {l.category.replace("_", " ")}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                      {l.quantity} {l.unit}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 capitalize">{l.city}</td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                      {new Date(l.expiresAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize",
                        statusColors[l.status] ?? "bg-gray-100 text-gray-600"
                      )}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/dashboard/listings/${l.id}`}
                          className="text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
                        >
                          View
                        </Link>
                        {l.status === "available" && (
                          <>
                            <Link
                              href={`/dashboard/donor/listings/${l.id}/edit`}
                              className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                            >
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDelete(l.id, l.title)}
                              disabled={!!deletingId || isPending}
                              className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                              aria-label={`Delete ${l.title}`}
                              title="Delete listing"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, listings.length)} of {listings.length}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={cn(
                  "h-8 w-8 rounded-lg text-xs font-semibold transition-colors",
                  currentPage === n
                    ? "bg-green-600 text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
