"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, CheckCircle, Clock, Package, Truck, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type PickupInfo = {
  volunteerName:       string;
  status:              string;
  deliveryOtp:         string | null;  // only set when volunteer is picked_up + not yet verified
  deliveryOtpVerified: boolean;
};

type Claim = {
  id:           string;
  title:        string;
  quantity:     number;
  unit:         string;
  donorName:    string;
  pickupAddress:string;
  city:         string;
  status:       string;
  claimedAt:    string | null;
  completedAt:  string | null;
  expiresAt:    string;
  pickup:       PickupInfo | null;
};

const statusStyles: Record<string, string> = {
  claimed:   "bg-blue-100 text-blue-700",
  reserved:  "bg-indigo-100 text-indigo-700",
  picked_up: "bg-orange-100 text-orange-700",
  delivered: "bg-green-100 text-green-700",
  completed: "bg-green-100 text-green-700",
  expired:   "bg-red-100 text-red-600",
};

const statusLabel: Record<string, string> = {
  claimed:   "Claimed",
  reserved:  "Volunteer Reserved",
  picked_up: "Volunteer En Route",
  delivered: "Delivered",
  completed: "Completed",
  expired:   "Expired",
};

export default function ClaimedListings({ listings }: { listings: Claim[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [localStatus, setLocalStatus] = useState<Record<string, string>>({});
  const { success, error: toastError } = useToast();

  const handleComplete = async (id: string, title: string) => {
    setCompletingId(id);
    try {
      const res = await fetch("/api/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: id }),
      });
      if (res.ok) {
        setLocalStatus(prev => ({ ...prev, [id]: "completed" }));
        success(`"${title}" marked as collected!`);
        startTransition(() => router.refresh());
      } else {
        const json = await res.json();
        toastError(json.error ?? "Failed to mark as collected");
      }
    } finally {
      setCompletingId(null);
    }
  };

  if (listings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center">
        <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-gray-800">No claims yet</h3>
        <p className="mt-1 text-sm text-gray-400">Browse available food and claim what you need</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {listings.map(claim => {
        const currentStatus = localStatus[claim.id] ?? claim.status;
        const isCompleting  = completingId === claim.id;
        const canComplete   = currentStatus === "claimed";
        const isEnRoute     = currentStatus === "picked_up";
        const pickup        = claim.pickup;

        return (
          <div key={claim.id}
            className={cn(
              "bg-white rounded-2xl border p-5 space-y-4 transition-all",
              ["completed","delivered"].includes(currentStatus)
                ? "border-green-100 bg-green-50/30"
                : isEnRoute
                  ? "border-orange-200 bg-orange-50/20"
                  : "border-gray-100 hover:shadow-sm"
            )}>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-sm font-bold text-gray-900 truncate">{claim.title}</h3>
                  <span className={cn("text-xs font-semibold px-2.5 py-0.5 rounded-full",
                    statusStyles[currentStatus] ?? "bg-gray-100 text-gray-600")}>
                    {statusLabel[currentStatus] ?? currentStatus}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-gray-400" />
                    {claim.quantity} {claim.unit}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {claim.pickupAddress}, <span className="capitalize">{claim.city}</span>
                  </span>
                  <span>By <strong className="text-gray-700">{claim.donorName}</strong></span>
                </div>

                {/* Timestamps */}
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-400">
                  {claim.claimedAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Claimed {new Date(claim.claimedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                  {claim.completedAt && (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="w-3 h-3" />
                      Completed {new Date(claim.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  )}
                </div>

                {/* Volunteer info */}
                {pickup && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Truck className="w-3.5 h-3.5 text-gray-400" />
                    Volunteer: <strong className="text-gray-700">{pickup.volunteerName}</strong>
                    {pickup.deliveryOtpVerified && (
                      <span className="flex items-center gap-1 text-green-600 font-semibold ml-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Delivery confirmed
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Mark collected */}
              {canComplete && (
                <Button
                  onClick={() => handleComplete(claim.id, claim.title)}
                  isLoading={isCompleting}
                  disabled={!!completingId || isPending}
                  size="sm"
                  variant="outline"
                  className="flex-shrink-0 border-green-500 text-green-700 hover:bg-green-50">
                  {!isCompleting && <CheckCircle className="w-3.5 h-3.5" />}
                  Mark Collected
                </Button>
              )}

              {["completed","delivered"].includes(currentStatus) && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600 flex-shrink-0">
                  <CheckCircle className="w-4 h-4" /> Collected
                </div>
              )}
            </div>

            {/* ── DELIVERY OTP — shown ONLY when volunteer is en route ──────── */}
            {isEnRoute && pickup?.deliveryOtp && (
              <div className="border-2 border-orange-300 bg-orange-50 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Truck className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-orange-800">
                      Volunteer is on the way!
                    </p>
                    <p className="text-xs text-orange-600">
                      {pickup.volunteerName} is delivering your food now.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-orange-200 rounded-xl p-4 text-center space-y-1">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    🔐 Your Delivery OTP
                  </p>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    When the volunteer arrives at your doorstep,<br />
                    <strong>tell them this OTP verbally</strong> to confirm you received the food.
                  </p>
                  <p className="font-mono text-4xl font-black text-orange-600 tracking-[0.3em] mt-2">
                    {pickup.deliveryOtp}
                  </p>
                  <p className="text-xs text-orange-400 mt-1">
                    Do NOT share this until you have physically received the food.
                  </p>
                </div>
              </div>
            )}

            {/* Already verified */}
            {isEnRoute && pickup?.deliveryOtpVerified && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <ShieldCheck className="w-4 h-4 text-green-600 flex-shrink-0" />
                <p className="text-xs font-semibold text-green-700">
                  Delivery OTP verified — volunteer confirmed receipt ✓
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
