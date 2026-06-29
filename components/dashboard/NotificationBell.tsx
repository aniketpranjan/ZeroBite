"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, X, Package, HandshakeIcon, CheckCircle, Wifi, WifiOff } from "lucide-react";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

interface Props {
  role: string;
  userId: string;
}

const categoryEmoji: Record<string, string> = {
  cooked: "🍛", raw: "🥩", packaged: "📦",
  dairy: "🥛", bakery: "🥖", fruits_vegetables: "🥦", other: "📋",
};

function NotificationItem({
  n,
  onDismiss,
}: {
  n: AppNotification;
  onDismiss: (id: string) => void;
}) {
  let icon = <Package className="w-4 h-4 text-green-600" />;
  let title = "";
  let body = "";

  if (n.type === "new_listing") {
    const p = n.payload;
    icon = <span className="text-base">{categoryEmoji[p.category] ?? "🍽️"}</span>;
    title = "New food available";
    body = `${p.title} — ${p.quantity} ${p.unit} in ${p.city} (by ${p.donorName})`;
  } else if (n.type === "listing_claimed") {
    const p = n.payload;
    icon = <HandshakeIcon className="w-4 h-4 text-blue-600" />;
    title = "Your listing was claimed!";
    body = `"${p.listingTitle}" was claimed by ${p.ngoName}`;
  } else if (n.type === "listing_completed") {
    const p = n.payload;
    icon = <CheckCircle className="w-4 h-4 text-emerald-600" />;
    title = "Pickup confirmed";
    body = `"${p.listingTitle}" has been marked as collected`;
  }

  const timeAgo = (() => {
    const diff = Date.now() - new Date(n.at).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  })();

  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group",
        !n.read && "bg-green-50/60"
      )}
    >
      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("text-xs font-semibold text-gray-800", !n.read && "text-green-800")}>
          {title}
        </p>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">{body}</p>
        <p className="text-xs text-gray-400 mt-1">{timeAgo}</p>
      </div>
      <button
        onClick={() => onDismiss(n.id)}
        className="p-1 rounded text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

export default function NotificationBell({ role, userId }: Props) {
  const { notifications, unreadCount, markAllRead, dismiss } = useNotifications({ role, userId });
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = () => {
    setOpen((prev) => {
      if (!prev) markAllRead();
      return !prev;
    });
  };

  // Pusher only works when env vars are configured
  const pusherEnabled =
    typeof window !== "undefined" &&
    !!process.env.NEXT_PUBLIC_PUSHER_KEY;

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={handleOpen}
        className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-green-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown — constrained to viewport, never clips off screen */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[min(320px,calc(100vw-2rem))] bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden"
          style={{ maxHeight: "min(400px, calc(100vh - 80px))" }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 sticky top-0 bg-white z-10">
            <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
            <div className="flex items-center gap-2">
              {pusherEnabled ? (
                <span className="flex items-center gap-1 text-xs text-green-600">
                  <Wifi className="w-3 h-3" />
                  Live
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-gray-400" title="Add Pusher keys to .env.local for live notifications">
                  <WifiOff className="w-3 h-3" />
                  Polling
                </span>
              )}
              <button onClick={() => setOpen(false)} className="p-1 rounded text-gray-400 hover:text-gray-600 transition-colors" aria-label="Close">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* List — scrollable */}
          <div className="overflow-y-auto divide-y divide-gray-50" style={{ maxHeight: "calc(min(400px, calc(100vh - 80px)) - 90px)" }}>
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No notifications yet</p>
                <p className="text-xs text-gray-300 mt-1">
                  {role === "ngo"
                    ? "You'll be notified when new food is posted"
                    : "You'll be notified when your listing is claimed"}
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotificationItem key={n.id} n={n} onDismiss={dismiss} />
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2.5 bg-white sticky bottom-0">
              <button
                onClick={() => notifications.forEach((n) => dismiss(n.id))}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
