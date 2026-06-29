import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import Listing from "@/models/Listing";
import { z } from "zod";

const patchSchema = z.object({
  title:       z.string().min(3).max(120).optional(),
  description: z.string().max(500).optional(),
  location:    z.string().min(3).max(200).optional(),
  city:        z.string().min(2).max(50).optional(),
  startTime:   z.string().optional(),
  endTime:     z.string().optional(),
  attendees:   z.number().min(0).optional(),
  status:      z.enum(["upcoming","active","ended","cancelled"]).optional(),
});

// PATCH /api/events/[id] — admin edits an event
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body   = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const updates: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.startTime) updates.startTime = new Date(parsed.data.startTime);
    if (parsed.data.endTime)   updates.endTime   = new Date(parsed.data.endTime);

    const event = await Event.findByIdAndUpdate(id, { $set: updates }, { new: true });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    return NextResponse.json({ event, message: "Event updated" });
  } catch (err) {
    console.error("[EVENT_PATCH]", err);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

// DELETE /api/events/[id] — admin or organizer deletes an event
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const event = await Event.findById(id);
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    // Only the organizer or an admin can delete
    const isOrganizer = event.organizerId.toString() === session.user.id;
    if (!isOrganizer && session.user.role !== "admin") {
      return NextResponse.json({ error: "You can only delete your own events" }, { status: 403 });
    }

    await event.deleteOne();

    // Unlink any listing that was tied to this event
    if (event.listingId) {
      await Listing.findByIdAndUpdate(event.listingId, { $unset: { eventId: "" } });
    }

    return NextResponse.json({ message: "Event deleted" });
  } catch (err) {
    console.error("[EVENT_DELETE]", err);
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}
