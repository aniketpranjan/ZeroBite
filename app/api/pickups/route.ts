import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import Pickup from "@/models/Pickup";
import User from "@/models/User";
import { createHash, randomBytes } from "crypto";
import { awardPoints } from "@/lib/rewards";
import { sendPickupAssignedEmail, sendDeliveryOtpEmail } from "@/lib/mailer";

function genToken(len = 6) {
  return randomBytes(12).toString("hex").toUpperCase().slice(0, len);
}

function genOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// POST /api/pickups — volunteer reserves a listing for pickup
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "volunteer") {
      return NextResponse.json({ error: "Only volunteers can reserve pickups" }, { status: 403 });
    }

    const { listingId } = await req.json();
    if (!listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 });

    await connectDB();

    const listing = await Listing.findOneAndUpdate(
      { _id: listingId, status: { $in: ["available", "claimed"] } },
      { status: "reserved", volunteerId: session.user.id },
      { new: true }
    );
    if (!listing) {
      return NextResponse.json({ error: "Listing is not available for pickup" }, { status: 409 });
    }

    // ── OTP 1: Pickup OTP — Donor tells this to volunteer ─────────────────────
    const rawPickupOtp    = genOTP();
    const hashedPickupOtp = createHash("sha256").update(rawPickupOtp).digest("hex");

    // ── OTP 2: Delivery OTP — NGO gives this to volunteer at doorstep ─────────
    const rawDeliveryOtp    = genOTP();
    const hashedDeliveryOtp = createHash("sha256").update(rawDeliveryOtp).digest("hex");

    const token  = genToken(6);
    const qrData = JSON.stringify({ token, listingId: listing._id.toString(), volunteerId: session.user.id });

    // ── Fetch NGO info (delivery destination) ─────────────────────────────────
    let ngoId:      string | undefined;
    let ngoName:    string | undefined;
    let ngoAddress: string | undefined;
    let ngoCity:    string | undefined;
    let ngoPhone:   string | undefined;
    let ngoEmail:   string | undefined;

    if (listing.claimedBy) {
      const ngoUser = await User.findById(listing.claimedBy).lean();
      if (ngoUser) {
        ngoId      = ngoUser._id.toString();
        ngoName    = ngoUser.organizationName || ngoUser.name;
        ngoAddress = ngoUser.address  ?? "";
        ngoCity    = ngoUser.city     ?? "";
        ngoPhone   = ngoUser.phone    ?? "";
        ngoEmail   = ngoUser.email;
      }
    }

    const pickup = await Pickup.create({
      listingId:           listing._id,
      listingTitle:        listing.title,
      donorId:             listing.donorId,
      donorName:           listing.donorName,
      volunteerId:         session.user.id,
      volunteerName:       session.user.name || "Volunteer",
      status:              "reserved",
      // NGO delivery destination
      ngoId:               listing.claimedBy,
      ngoName:             ngoName,
      ngoAddress:          ngoAddress,
      ngoCity:             ngoCity,
      ngoPhone:            ngoPhone,
      // OTPs
      pickupToken:         token,
      otpCode:             hashedPickupOtp,
      otpVerified:         false,
      deliveryOtpCode:     hashedDeliveryOtp,
      deliveryOtpPlain:    rawDeliveryOtp,
      deliveryOtpVerified: false,
      qrData,
    });

    // Send pickup OTP email to volunteer
    try {
      const volunteerUser = await User.findById(session.user.id);
      if (volunteerUser?.email) {
        await sendPickupAssignedEmail(
          volunteerUser.email, volunteerUser.name,
          token, rawPickupOtp, listing.title
        );
      }
    } catch (mailErr) {
      console.warn("[PICKUP_MAIL_WARN]", mailErr);
    }

    // Send delivery OTP email to NGO
    try {
      if (ngoEmail) {
        await sendDeliveryOtpEmail(
          ngoEmail,
          ngoName ?? "NGO",
          rawDeliveryOtp,
          listing.title,
          session.user.name || "Volunteer"
        );
      }
    } catch (mailErr) {
      console.warn("[DELIVERY_OTP_MAIL_WARN]", mailErr);
    }

    await awardPoints(session.user.id, "pickup");

    return NextResponse.json({
      pickup: {
        ...pickup.toObject(),
        otpCode: undefined,
        deliveryOtpCode: undefined,
        deliveryOtpPlain: undefined,
      },
      otp: rawPickupOtp, // Volunteer shows this to donor
      // deliveryOtp intentionally NOT returned — NGO gets it via email only
    }, { status: 201 });

  } catch (err) {
    console.error("[PICKUP_POST]", err);
    return NextResponse.json({ error: "Failed to create pickup" }, { status: 500 });
  }
}

// GET /api/pickups — volunteer's pickups
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = { volunteerId: session.user.id };
    if (status) filter.status = status;

    const pickups = await Pickup.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ pickups });
  } catch (err) {
    console.error("[PICKUP_GET]", err);
    return NextResponse.json({ error: "Failed to fetch pickups" }, { status: 500 });
  }
}
