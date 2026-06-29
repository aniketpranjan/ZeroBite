import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().min(10).max(500).optional(),
  category: z.enum(["cooked", "raw", "packaged", "dairy", "bakery", "fruits_vegetables", "other"]).optional(),
  quantity: z.number().min(0.1).optional(),
  unit: z.string().min(1).max(20).optional(),
  expiresAt: z.string().refine((v) => !isNaN(Date.parse(v)), "Invalid date").optional(),
  pickupAddress: z.string().min(5).max(200).optional(),
  city: z.string().min(2).max(50).optional(),
  notes: z.string().max(300).optional(),
});

// GET /api/listings/[id]
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    const listing = await Listing.findById(id).lean();
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json({ listing });
  } catch (err) {
    console.error("[LISTING_GET]", err);
    return NextResponse.json({ error: "Failed to fetch listing" }, { status: 500 });
  }
}

// PATCH /api/listings/[id] — donor edits their listing
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const listing = await Listing.findById(id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // Only the donor who created it (or admin) can edit
    const isOwner = listing.donorId.toString() === session.user.id;
    if (!isOwner && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Can only edit if still available
    if (listing.status !== "available" && session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Cannot edit a listing that has already been claimed" },
        { status: 409 }
      );
    }

    const updates: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.expiresAt) updates.expiresAt = new Date(parsed.data.expiresAt);
    if (parsed.data.city) updates.city = parsed.data.city.toLowerCase();

    const updated = await Listing.findByIdAndUpdate(id, { $set: updates }, { new: true });
    return NextResponse.json({ listing: updated });
  } catch (err) {
    console.error("[LISTING_PATCH]", err);
    return NextResponse.json({ error: "Failed to update listing" }, { status: 500 });
  }
}

// DELETE /api/listings/[id] — donor deletes their listing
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

    const listing = await Listing.findById(id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    const isOwner = listing.donorId.toString() === session.user.id;
    if (!isOwner && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await Listing.findByIdAndDelete(id);
    return NextResponse.json({ message: "Listing deleted" });
  } catch (err) {
    console.error("[LISTING_DELETE]", err);
    return NextResponse.json({ error: "Failed to delete listing" }, { status: 500 });
  }
}
