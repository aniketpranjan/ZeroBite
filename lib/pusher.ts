import Pusher from "pusher";
import PusherClient from "pusher-js";

// ── Server-side Pusher instance ───────────────────────────────────────────────
let pusherServer: Pusher | null = null;

export function getPusherServer(): Pusher | null {
  if (
    !process.env.PUSHER_APP_ID ||
    !process.env.PUSHER_KEY ||
    !process.env.PUSHER_SECRET ||
    !process.env.PUSHER_CLUSTER
  ) {
    return null; // Pusher not configured — notifications silently disabled
  }

  if (!pusherServer) {
    pusherServer = new Pusher({
      appId: process.env.PUSHER_APP_ID,
      key: process.env.PUSHER_KEY,
      secret: process.env.PUSHER_SECRET,
      cluster: process.env.PUSHER_CLUSTER,
      useTLS: true,
    });
  }
  return pusherServer;
}

// ── Client-side Pusher instance (singleton) ───────────────────────────────────
let pusherClient: PusherClient | null = null;

export function getPusherClient(): PusherClient | null {
  if (typeof window === "undefined") return null;
  if (
    !process.env.NEXT_PUBLIC_PUSHER_KEY ||
    !process.env.NEXT_PUBLIC_PUSHER_CLUSTER
  ) {
    return null;
  }

  if (!pusherClient) {
    pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
    });
  }
  return pusherClient;
}

// ── Channel + event names ─────────────────────────────────────────────────────
export const CHANNELS = {
  NGO_FEED: "ngo-feed",           // all NGOs subscribe — new listings broadcast here
  donor: (id: string) => `private-donor-${id}`,  // donor's private channel
  ngo:   (id: string) => `private-ngo-${id}`,    // NGO's private channel
};

export const EVENTS = {
  NEW_LISTING:  "new-listing",    // broadcast to ngo-feed
  LISTING_CLAIMED: "listing-claimed",  // sent to donor's channel
  LISTING_COMPLETED: "listing-completed",
};

// ── Notification payload types ────────────────────────────────────────────────
export interface NewListingPayload {
  id: string;
  title: string;
  category: string;
  quantity: number;
  unit: string;
  city: string;
  donorName: string;
  expiresAt: string;
}

export interface ClaimPayload {
  listingId: string;
  listingTitle: string;
  ngoName: string;
  claimedAt: string;
}
