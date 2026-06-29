import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import Link from "next/link";
import { Calendar, MapPin, Users, PlusCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import EventsClient from "./EventsClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Campus Events — ZeroBite" };

export default async function EventsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (session.user.role !== "admin") filter.organizerId = session.user.id;

  const events = await Event.find(filter).sort({ startTime: -1 }).limit(50).lean();

  const serialised = events.map(e => ({
    id:           e._id.toString(),
    title:        e.title,
    description:  e.description ?? null,
    location:     e.location,
    city:         e.city,
    startTime:    e.startTime.toISOString(),
    endTime:      e.endTime.toISOString(),
    status:       e.status,
    attendees:    e.attendees ?? 0,
    listingId:    e.listingId?.toString() ?? null,
    reminderSent: e.reminderSent,
  }));

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Campus Events</h1>
          <p className="mt-1 text-sm text-gray-500">
            {events.length} event{events.length !== 1 ? "s" : ""}
            {session.user.role !== "admin" && " — yours"}
          </p>
        </div>
        {/* Any logged-in user can create an event */}
        <Link href="/dashboard/events/new"
          className="inline-flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors shadow-sm">
          <PlusCircle className="w-4 h-4" />
          Create Event
        </Link>
      </div>

      <EventsClient events={serialised} isAdmin={session.user.role === "admin"} />
    </div>
  );
}
