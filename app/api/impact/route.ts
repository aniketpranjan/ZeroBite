import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import { calculateImpact } from "@/lib/impact";

export const revalidate = 60;

// GET /api/impact — platform-wide environmental impact stats
export async function GET() {
  try {
    await connectDB();
    const completed = await Listing.countDocuments({ status: "completed" });
    const impact    = calculateImpact(completed);
    return NextResponse.json({ impact, completed });
  } catch (err) {
    console.error("[IMPACT_GET]", err);
    return NextResponse.json({ error: "Failed to fetch impact" }, { status: 500 });
  }
}
