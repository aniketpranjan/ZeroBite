"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getPusherClient, CHANNELS, EVENTS } from "@/lib/pusher";
import type { NewListingPayload, ClaimPayload } from "@/lib/pusher";

export type AppNotification =
  | { id: string; type: "new_listing";       read: boolean; at: string; payload: NewListingPayload }
  | { id: string; type: "listing_claimed";   read: boolean; at: string; payload: ClaimPayload }
  | { id: string; type: "listing_completed"; read: boolean; at: string; payload: { listingId: string; listingTitle: string } };

interface UseNotificationsOptions {
  role: string;
  userId: string;
}

const MAX_NOTIFICATIONS = 20;
const POLL_INTERVAL_MS  = 30_000; // 30 s fallback poll for NGOs without Pusher

export function useNotifications({ role, userId }: UseNotificationsOptions) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  // Track the timestamp of the most recently seen listing so polling only shows new ones
  const lastSeenAt = useRef<string>(new Date().toISOString());

  const add = useCallback((n: Omit<AppNotification, "id" | "read" | "at">) => {
    setNotifications((prev) => {
      const next = [
        { ...n, id: crypto.randomUUID(), read: false, at: new Date().toISOString() } as AppNotification,
        ...prev,
      ].slice(0, MAX_NOTIFICATIONS);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // ── Pusher real-time (when configured) ──────────────────────────────────────
  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return; // will fall back to polling below

    const channels: ReturnType<typeof pusher.subscribe>[] = [];

    if (role === "ngo") {
      const ngoFeed = pusher.subscribe(CHANNELS.NGO_FEED);
      ngoFeed.bind(EVENTS.NEW_LISTING, (data: NewListingPayload) => {
        add({ type: "new_listing", payload: data });
        lastSeenAt.current = new Date().toISOString();
      });
      channels.push(ngoFeed);

      const ngoPrivate = pusher.subscribe(CHANNELS.ngo(userId));
      ngoPrivate.bind(EVENTS.LISTING_COMPLETED, (data: { listingId: string; listingTitle: string }) => {
        add({ type: "listing_completed", payload: data });
      });
      channels.push(ngoPrivate);
    }

    if (role === "donor") {
      const donorPrivate = pusher.subscribe(CHANNELS.donor(userId));
      donorPrivate.bind(EVENTS.LISTING_CLAIMED, (data: ClaimPayload) => {
        add({ type: "listing_claimed", payload: data });
      });
      channels.push(donorPrivate);
    }

    return () => {
      channels.forEach((ch) => { ch.unbind_all(); pusher.unsubscribe(ch.name); });
    };
  }, [role, userId, add]);

  // ── Polling fallback for NGOs (works without Pusher) ────────────────────────
  useEffect(() => {
    if (role !== "ngo") return;

    // If Pusher is configured, no need to poll
    const pusherConfigured = !!(
      process.env.NEXT_PUBLIC_PUSHER_KEY &&
      process.env.NEXT_PUBLIC_PUSHER_CLUSTER
    );
    if (pusherConfigured) return;

    const poll = async () => {
      try {
        const res = await fetch(
          `/api/listings?status=available&limit=5`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const json = await res.json();
        const listings: Array<{
          _id: string; title: string; category: string;
          quantity: number; unit: string; city: string;
          donorName: string; expiresAt: string; createdAt: string;
        }> = json.listings ?? [];

        // Only surface listings created AFTER the last check
        const cutoff = new Date(lastSeenAt.current);
        const fresh  = listings.filter(l => new Date(l.createdAt) > cutoff);

        if (fresh.length > 0) {
          // Update cutoff to newest
          lastSeenAt.current = fresh[0].createdAt;

          fresh.forEach(l => {
            add({
              type: "new_listing",
              payload: {
                id:        l._id,
                title:     l.title,
                category:  l.category,
                quantity:  l.quantity,
                unit:      l.unit,
                city:      l.city,
                donorName: l.donorName,
                expiresAt: l.expiresAt,
              },
            });
          });
        }
      } catch { /* silent */ }
    };

    const id = setInterval(poll, POLL_INTERVAL_MS);
    // Do one immediate poll on mount
    poll();
    return () => clearInterval(id);
  }, [role, add]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return { notifications, unreadCount, markAllRead, dismiss };
}
