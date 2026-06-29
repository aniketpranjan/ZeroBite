import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getLeaderboard } from "@/lib/rewards";

// GET /api/leaderboard — public leaderboard
export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
    const board = await getLeaderboard(limit);

    return NextResponse.json({ leaderboard: board });
  } catch (err) {
    console.error("[LEADERBOARD_GET]", err);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
