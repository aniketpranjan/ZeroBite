import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";

/**
 * GET /api/stats — public platform stats for the landing page.
 * No auth required. Results are cached for 60 seconds.
 */
export const revalidate = 60;

export async function GET() {
  try {
    await connectDB();

    const [
      totalDonors,
      totalNGOs,
      completedListings,
      activeListings,
    ] = await Promise.all([
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "ngo" }),
      Listing.countDocuments({ status: "completed" }),
      Listing.countDocuments({ status: "available", expiresAt: { $gt: new Date() } }),
    ]);

    return NextResponse.json({
      totalDonors,
      totalNGOs,
      completedListings,
      activeListings,
      estimatedMeals: completedListings * 15,
    });
  } catch (err) {
    console.error("[STATS_GET]", err);
    // Return fallback numbers so the landing page never breaks
    return NextResponse.json({
      totalDonors: 0,
      totalNGOs: 0,
      completedListings: 0,
      activeListings: 0,
      estimatedMeals: 0,
    });
  }
}
