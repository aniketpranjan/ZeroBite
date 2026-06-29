"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, MapPin, Users, ArrowRight, Trash2, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

type EventItem = {
  id: string;
  title: string;
  description: string | null;
  location: string;
  city: string;
  startTime: string;
  endTime: string;
  status: string;
  attendees: number;
  listingId: string | null;
  reminderSent: boolean;
};

const statusColors: Record<string, string> = {
  upcoming:  "bg-blue-100 text-blue-700",
  active:    "bg-green-100 text-green-700",
  ended:     "bg-gray-100 text-gray-600",
  cancelled: "bg-red-100 text-red-600",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function EventsClient({
  events: initial,
  isAdmin,
}: {
  events: EventItem[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [events, setEvents] = useState(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { success, error: toastError } = useToast();

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete event "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    const res  = await fetch(`/api/events/${id}`, { method: "DELETE" });
    const json = await res.json();
    setDeletingId(null);
    if (res.ok) {
      setEvents(prev => prev.filter(e => e.id !== id));
      success(`"${title}" deleted.`);
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Failed to delete event");
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res  = await fetch(`/api/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok) {
      setEvents(prev => prev.map(e => e.id === id ? { ...e, status } : e));
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Failed to update status");
    }
  };

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center">
        <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
        <p className="text-base font-semibold text-gray-800">No events yet</p>
        <p className="text-sm text-gray-400 mt-1 mb-4">Create your first campus event</p>
        <Link href="/dashboard/events/new"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors">
          Create Event
        </Link>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {events.map(e => (
        <div key={e.id}
          className={cn(
            "bg-white rounded-2xl border border-gray-100 p-5 space-y-3 hover:shadow-sm transition-shadow",
            deletingId === e.id && "opacity-50 pointer-events-none"
          )}>

          {/* Header: title + status + delete */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-bold text-gray-900 leading-tight flex-1">{e.title}</h3>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {/* Status — editable for admin, read-only for others */}
              {isAdmin ? (
                <select
                  value={e.status}
                  onChange={ev => handleStatusChange(e.id, ev.target.value)}
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded-full border-0 cursor-pointer focus:outline-none",
                    statusColors[e.status] ?? "bg-gray-100 text-gray-600"
                  )}>
                  <option value="upcoming">Upcoming</option>
                  <option value="active">Active</option>
                  <option value="ended">Ended</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              ) : (
                <span className={cn(
                  "text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize",
                  statusColors[e.status] ?? "bg-gray-100 text-gray-600"
                )}>
                  {e.status}
                </span>
              )}

              {/* Delete button — available to all (API enforces ownership) */}
              <button
                onClick={() => handleDelete(e.id, e.title)}
                disabled={!!deletingId || isPending}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                aria-label="Delete event"
                title="Delete event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Description */}
          {e.description && (
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{e.description}</p>
          )}

          {/* Meta info */}
          <div className="space-y-1.5 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              {e.location}, <span className="capitalize">{e.city}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              {fmtDate(e.startTime)} → {fmtDate(e.endTime)}
            </div>
            {e.attendees > 0 && (
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-gray-400" />
                {e.attendees} attendees
              </div>
            )}
          </div>

          {/* Post-event surplus listing CTA */}
          {e.status === "ended" && !e.listingId && (
            <Link
              href={`/dashboard/donor/new?eventId=${e.id}&eventTitle=${encodeURIComponent(e.title)}`}
              className="flex items-center justify-between w-full bg-green-50 hover:bg-green-100 border border-green-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-green-700 transition-colors"
            >
              List surplus food from this event
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}

          {e.listingId && (
            <Link
              href={`/dashboard/listings/${e.listingId}`}
              className="flex items-center gap-2 text-xs text-green-600 font-medium hover:text-green-700"
            >
              <Package className="w-3.5 h-3.5" /> View surplus listing
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
