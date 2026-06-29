import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import { z } from "zod";

const createSchema = z.object({
  title:       z.string().min(3).max(120),
  description: z.string().max(500).optional(),
  location:    z.string().min(3).max(200),
  city:        z.string().min(2).max(50),
  startTime:   z.string().refine(v => !isNaN(Date.parse(v)), "Invalid date"),
  endTime:     z.string().refine(v => !isNaN(Date.parse(v)), "Invalid date"),
  attendees:   z.number().min(0).optional(),
});

// GET /api/events
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    // Non-admin organisers see only their own events
    if (session.user.role !== "admin") filter.organizerId = session.user.id;

    const events = await Event.find(filter).sort({ startTime: -1 }).limit(50).lean();
    return NextResponse.json({ events });
  } catch (err) {
    console.error("[EVENTS_GET]", err);
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}

// POST /api/events — admin creates an event
export async function POST(req: Request) {
  try {
    const session = await auth();
    // Any logged-in user can create an event (donors, NGOs, admins)
    if (!session?.user) {
      return NextResponse.json({ error: "You must be logged in to create events" }, { status: 401 });
    }

    const body   = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    await connectDB();
    const event = await Event.create({
      ...parsed.data,
      startTime:    new Date(parsed.data.startTime),
      endTime:      new Date(parsed.data.endTime),
      organizerId:  session.user.id,
      organizerName:session.user.name || "Admin",
      status:       new Date(parsed.data.startTime) > new Date() ? "upcoming" : "active",
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("[EVENTS_POST]", err);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
