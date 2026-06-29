import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import User from "@/models/User";
import { sendEventSurplusReminder } from "@/lib/mailer";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// GET /api/cron/events — called every 15 min by Vercel cron
// Sends surplus reminder to organizers whose events ended in the last 30 min
export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const now        = new Date();
    const thirtyAgo  = new Date(now.getTime() - 30 * 60_000);

    // Events that ended in the last 30 min and haven't had reminder sent
    const events = await Event.find({
      status:       { $in: ["active", "upcoming"] },
      endTime:      { $gte: thirtyAgo, $lte: now },
      reminderSent: false,
    });

    let sent = 0;
    for (const event of events) {
      // Mark ended
      event.status       = "ended";
      event.reminderSent = true;
      await event.save();

      // Send email to organizer
      try {
        const organizer = await User.findById(event.organizerId);
        if (organizer?.email) {
          const listingUrl = `${APP_URL}/dashboard/donor/new?eventId=${event._id}&eventTitle=${encodeURIComponent(event.title)}`;
          await sendEventSurplusReminder(organizer.email, organizer.name, event.title, listingUrl);
          sent++;
        }
      } catch (mailErr) {
        console.warn("[EVENT_CRON_MAIL_WARN]", mailErr);
      }
    }

    return NextResponse.json({ message: "Event cron complete", processed: events.length, emailsSent: sent });
  } catch (err) {
    console.error("[EVENT_CRON_ERROR]", err);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
