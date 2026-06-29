import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import Pickup from "@/models/Pickup";
import { createHash } from "crypto";
import { awardPoints } from "@/lib/rewards";
import { z } from "zod";

const patchSchema = z.object({
  action: z.enum([
    "verify_otp",           // Volunteer enters OTP from donor (confirms pickup)
    "mark_picked_up",       // Volunteer confirms they collected the food
    "verify_delivery_otp",  // Volunteer enters OTP from NGO (confirms delivery)
    "mark_delivered",       // Volunteer marks delivery complete (needs delivery OTP)
    "cancel",
  ]),
  otp: z.string().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body   = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    await connectDB();

    // Select both OTP fields (hidden by default)
    const pickup = await Pickup.findById(id).select("+otpCode +deliveryOtpCode");
    if (!pickup) return NextResponse.json({ error: "Pickup not found" }, { status: 404 });

    const isOwner = pickup.volunteerId.toString() === session.user.id;
    if (!isOwner && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { action, otp } = parsed.data;

    // ── OTP 1: Donor → Volunteer (confirms pickup) ──────────────────────────
    if (action === "verify_otp") {
      if (!otp) return NextResponse.json({ error: "OTP required" }, { status: 400 });
      const hashed = createHash("sha256").update(otp).digest("hex");
      if (hashed !== pickup.otpCode) {
        return NextResponse.json({ error: "Invalid pickup OTP. Get the correct OTP from the donor." }, { status: 400 });
      }
      pickup.otpVerified = true;
      await pickup.save();
      return NextResponse.json({ message: "Pickup OTP verified ✓ — you can now mark food as picked up." });
    }

    if (action === "mark_picked_up") {
      if (!pickup.otpVerified) {
        return NextResponse.json({
          error: "You must verify the donor OTP before marking as picked up.",
        }, { status: 400 });
      }
      pickup.status     = "picked_up";
      pickup.pickedUpAt = new Date();
      await pickup.save();
      await Listing.findByIdAndUpdate(pickup.listingId, { status: "picked_up" });
      return NextResponse.json({
        message: "Marked as picked up. Now deliver to the NGO — they will give you a delivery OTP to confirm receipt.",
      });
    }

    // ── OTP 2: NGO → Volunteer (confirms delivery receipt) ─────────────────
    if (action === "verify_delivery_otp") {
      if (pickup.status !== "picked_up") {
        return NextResponse.json({
          error: "Food must be picked up before verifying delivery.",
        }, { status: 400 });
      }
      if (!otp) return NextResponse.json({ error: "Delivery OTP required" }, { status: 400 });
      const hashed = createHash("sha256").update(otp).digest("hex");
      if (hashed !== pickup.deliveryOtpCode) {
        return NextResponse.json({
          error: "Invalid delivery OTP. Ask the NGO representative for their OTP.",
        }, { status: 400 });
      }
      pickup.deliveryOtpVerified = true;
      await pickup.save();
      return NextResponse.json({ message: "Delivery OTP verified ✓ — you can now mark as delivered." });
    }

    if (action === "mark_delivered") {
      if (!pickup.deliveryOtpVerified) {
        return NextResponse.json({
          error: "You must verify the NGO delivery OTP before marking as delivered.",
        }, { status: 400 });
      }
      pickup.status      = "delivered";
      pickup.deliveredAt = new Date();
      await pickup.save();
      await Listing.findByIdAndUpdate(pickup.listingId, {
        status: "delivered", completedAt: new Date(),
      });
      await awardPoints(pickup.volunteerId.toString(), "delivery", { meals: 15, co2: 6, water: 6000 });
      return NextResponse.json({ message: "Delivery confirmed! Thank you for your service 🎉" });
    }

    if (action === "cancel") {
      pickup.status = "cancelled";
      await pickup.save();
      await Listing.findByIdAndUpdate(pickup.listingId, {
        status: "available", volunteerId: undefined,
      });
      return NextResponse.json({ message: "Pickup cancelled." });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("[PICKUP_PATCH]", err);
    return NextResponse.json({ error: "Failed to update pickup" }, { status: 500 });
  }
}
