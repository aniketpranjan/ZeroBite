import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import { getPusherServer, CHANNELS, EVENTS, type ClaimPayload } from "@/lib/pusher";
import { z } from "zod";

const claimSchema = z.object({
  listingId: z.string().min(1),
});

// POST /api/requests — NGO claims a listing
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ngo") {
      return NextResponse.json({ error: "Only NGOs can claim listings" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = claimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await connectDB();

    const listing = await Listing.findById(parsed.data.listingId);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    if (listing.status !== "available") {
      return NextResponse.json({ error: "This listing is no longer available" }, { status: 409 });
    }
    if (listing.expiresAt < new Date()) {
      await Listing.findByIdAndUpdate(listing._id, { status: "expired" });
      return NextResponse.json({ error: "This listing has expired" }, { status: 410 });
    }

    const updated = await Listing.findOneAndUpdate(
      { _id: parsed.data.listingId, status: "available" },
      { status: "claimed", claimedBy: session.user.id, claimedAt: new Date() },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Listing was just claimed by someone else" }, { status: 409 });
    }

    // ── Pusher: notify the donor on their private channel ───────────────
    try {
      const pusher = getPusherServer();
      if (pusher) {
        const payload: ClaimPayload = {
          listingId:    updated._id.toString(),
          listingTitle: updated.title,
          ngoName:      session.user.name || "An NGO",
          claimedAt:    new Date().toISOString(),
        };
        await pusher.trigger(
          CHANNELS.donor(updated.donorId.toString()),
          EVENTS.LISTING_CLAIMED,
          payload
        );
      }
    } catch (pusherErr) {
      console.warn("[PUSHER_CLAIM_WARN]", pusherErr);
    }

    return NextResponse.json({ listing: updated, message: "Listing claimed successfully" });
  } catch (err) {
    console.error("[CLAIM_POST]", err);
    return NextResponse.json({ error: "Failed to claim listing" }, { status: 500 });
  }
}

// PATCH /api/requests — Mark a claimed listing as completed
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { listingId } = await req.json();
    if (!listingId) {
      return NextResponse.json({ error: "listingId is required" }, { status: 400 });
    }

    await connectDB();

    const listing = await Listing.findById(listingId);
    if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOwner   = listing.donorId.toString()  === session.user.id;
    const isClaimer = listing.claimedBy?.toString() === session.user.id;
    if (!isOwner && !isClaimer && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await Listing.findByIdAndUpdate(
      listingId,
      { status: "completed", completedAt: new Date() },
      { new: true }
    );

    // ── Pusher: notify the NGO on completion ────────────────────────────
    try {
      const pusher = getPusherServer();
      if (pusher && updated?.claimedBy) {
        await pusher.trigger(
          CHANNELS.ngo(updated.claimedBy.toString()),
          EVENTS.LISTING_COMPLETED,
          { listingId: updated._id.toString(), listingTitle: updated.title }
        );
      }
    } catch (pusherErr) {
      console.warn("[PUSHER_COMPLETE_WARN]", pusherErr);
    }

    return NextResponse.json({ listing: updated, message: "Marked as completed" });
  } catch (err) {
    console.error("[CLAIM_PATCH]", err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
