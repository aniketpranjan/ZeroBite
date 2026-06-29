import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";

/**
 * GET /api/cron/expire
 *
 * Marks all listings where expiresAt < now AND status = "available" as "expired".
 * Call this from an external cron job (e.g. Vercel Cron, cron-job.org) every 15–30 min.
 * Protect with a shared secret to prevent public triggering.
 */
export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const result = await Listing.updateMany(
      {
        status: "available",
        expiresAt: { $lt: new Date() },
      },
      { $set: { status: "expired" } }
    );

    console.log(`[EXPIRE_CRON] Expired ${result.modifiedCount} listings`);

    return NextResponse.json({
      message: "Expiry sweep complete",
      expired: result.modifiedCount,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[EXPIRE_CRON_ERROR]", err);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
