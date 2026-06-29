import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import { getPusherServer, CHANNELS, EVENTS, type NewListingPayload } from "@/lib/pusher";
import { z } from "zod";

// ── GET /api/listings ──────────────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    const session = await auth();
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status") || "available";
    const city   = searchParams.get("city")   || "";
    const limit  = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
    const page   = Math.max(parseInt(searchParams.get("page")  || "1"),  1);
    const skip   = (page - 1) * limit;

    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (session?.user?.role === "donor") {
      filter.donorId = session.user.id;
      if (status !== "all") filter.status = status;
    } else if (session?.user?.role === "admin") {
      if (status !== "all") filter.status = status;
    } else {
      filter.status = "available";
      filter.expiresAt = { $gt: new Date() };
    }

    if (city) filter.city = city.toLowerCase();

    const [listings, total] = await Promise.all([
      Listing.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Listing.countDocuments(filter),
    ]);

    return NextResponse.json({
      listings,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("[LISTINGS_GET]", err);
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 });
  }
}

// ── POST /api/listings ─────────────────────────────────────────────────────
const createSchema = z.object({
  title:          z.string().min(3).max(100),
  description:    z.string().min(10).max(500),
  category:       z.enum(["cooked", "raw", "packaged", "dairy", "bakery", "fruits_vegetables", "other"]),
  isVeg:          z.boolean().optional(),
  quantity:       z.number().min(0.1),
  numberOfMeals:  z.number().min(0).optional(),
  unit:           z.string().min(1).max(20),
  expiresAt:      z.string().refine((v) => !isNaN(Date.parse(v)), "Invalid date"),
  pickupStartTime:z.string().optional(),
  pickupEndTime:  z.string().optional(),
  pickupAddress:  z.string().min(5).max(200),
  city:           z.string().min(2).max(50),
  images:         z.array(z.string().url()).max(5).optional(),
  notes:          z.string().max(300).optional(),
  eventId:        z.string().optional(),
  aiAnalysis: z.object({
    freshnessPercentage:   z.number().min(0).max(100),
    estimatedSafeHours:    z.number().min(0),
    confidenceScore:       z.number().min(0).max(100),
    storageRecommendation: z.string(),
    visibleSpoilage:       z.boolean(),
    allergens:             z.array(z.string()),
  }).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "donor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const listing = await Listing.create({
      ...parsed.data,
      expiresAt:       new Date(parsed.data.expiresAt),
      pickupStartTime: parsed.data.pickupStartTime ? new Date(parsed.data.pickupStartTime) : undefined,
      pickupEndTime:   parsed.data.pickupEndTime   ? new Date(parsed.data.pickupEndTime)   : undefined,
      isVeg:           parsed.data.isVeg ?? true,
      numberOfMeals:   parsed.data.numberOfMeals ?? 0,
      donorId:         session.user.id,
      donorName:       session.user.name || "Anonymous",
      status:          "available",
      ...(parsed.data.aiAnalysis && {
        aiAnalysis: { ...parsed.data.aiAnalysis, analyzedAt: new Date() },
      }),
    });

    // ── Pusher: broadcast new listing to all NGOs ───────────────────────
    try {
      const pusher = getPusherServer();
      if (pusher) {
        const payload: NewListingPayload = {
          id:        listing._id.toString(),
          title:     listing.title,
          category:  listing.category,
          quantity:  listing.quantity,
          unit:      listing.unit,
          city:      listing.city,
          donorName: listing.donorName,
          expiresAt: listing.expiresAt.toISOString(),
        };
        await pusher.trigger(CHANNELS.NGO_FEED, EVENTS.NEW_LISTING, payload);
      }
    } catch (pusherErr) {
      // Non-fatal — log and continue
      console.warn("[PUSHER_TRIGGER_WARN]", pusherErr);
    }

    return NextResponse.json({ listing }, { status: 201 });
  } catch (err) {
    console.error("[LISTINGS_POST]", err);
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}
