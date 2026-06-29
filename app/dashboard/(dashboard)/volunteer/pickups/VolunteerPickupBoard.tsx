"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Truck, MapPin, Clock, Package, CheckCircle2,
  QrCode, KeyRound, Leaf, ShieldCheck, Navigation, Phone,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type NgoInfo = { name: string; address: string; city: string; phone: string };

type AvailableListing = {
  id: string; title: string; category: string;
  quantity: number; unit: string; isVeg: boolean;
  pickupAddress: string; city: string;
  donorName: string; expiresAt: string; status: string;
  ngo: NgoInfo | null;
};

type MyPickup = {
  id: string; listingId: string; listingTitle: string;
  donorName: string; status: string; pickupToken: string;
  otpVerified: boolean; deliveryOtpVerified: boolean;
  createdAt: string; pickedUpAt: string | null; deliveredAt: string | null;
  ngoName: string | null; ngoAddress: string | null;
  ngoCity: string | null; ngoPhone: string | null;
};

const statusColors: Record<string, string> = {
  reserved:  "bg-blue-100 text-blue-700",
  picked_up: "bg-orange-100 text-orange-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
};
const statusLabels: Record<string, string> = {
  reserved: "Reserved", picked_up: "Picked Up",
  delivered: "Delivered", cancelled: "Cancelled",
};

function StepBar({ status, otpVerified, deliveryOtpVerified }: {
  status: string; otpVerified: boolean; deliveryOtpVerified: boolean;
}) {
  const steps = [
    { label: "Reserved",    done: true },
    { label: "Donor OTP ✓", done: otpVerified },
    { label: "Picked Up",   done: status === "picked_up" || status === "delivered" },
    { label: "NGO OTP ✓",   done: deliveryOtpVerified },
    { label: "Delivered",   done: status === "delivered" },
  ];
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1">
      {steps.map((s, i) => (
        <div key={s.label} className="flex items-center gap-1 flex-shrink-0">
          <div className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
            s.done ? "bg-green-500 text-white" : "bg-gray-200 text-gray-400")}>
            {s.done ? "✓" : i + 1}
          </div>
          <span className={cn("text-[10px] font-medium whitespace-nowrap",
            s.done ? "text-green-600" : "text-gray-400")}>{s.label}</span>
          {i < steps.length - 1 && (
            <div className={cn("w-4 h-px flex-shrink-0", s.done ? "bg-green-400" : "bg-gray-200")} />
          )}
        </div>
      ))}
    </div>
  );
}

function NgoAddressCard({ ngoName, ngoAddress, ngoCity, ngoPhone, label = "Delivery Destination" }: {
  ngoName: string | null; ngoAddress: string | null;
  ngoCity: string | null; ngoPhone: string | null;
  label?: string;
}) {
  if (!ngoName && !ngoAddress) return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400 flex items-center gap-1.5">
        <Navigation className="w-3.5 h-3.5" />
        No NGO address on file — ask them directly for their location.
      </p>
    </div>
  );

  const mapsQuery = [ngoAddress, ngoCity].filter(Boolean).join(", ");
  const mapsUrl   = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
      <p className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
        <Navigation className="w-3.5 h-3.5" />
        {label}
      </p>
      <div className="space-y-1">
        {ngoName && <p className="text-sm font-semibold text-blue-900">{ngoName}</p>}
        {ngoAddress && (
          <p className="text-xs text-blue-700 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            {ngoAddress}{ngoCity ? `, ${ngoCity}` : ""}
          </p>
        )}
        {ngoPhone && (
          <p className="text-xs text-blue-700 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 flex-shrink-0" />
            <a href={`tel:${ngoPhone}`} className="underline hover:text-blue-900">{ngoPhone}</a>
          </p>
        )}
      </div>
      {mapsQuery && (
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors mt-1">
          Open in Google Maps <ArrowRight className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}

function timeLeft(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return { label: "Expired", urgent: true };
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (h < 1)  return { label: `${m}m left`, urgent: true };
  if (h < 3)  return { label: `${h}h ${m}m`, urgent: true };
  return { label: `${h}h left`, urgent: false };
}

export default function VolunteerPickupBoard({
  availableListings, myPickups,
}: {
  availableListings: AvailableListing[];
  myPickups: MyPickup[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { success, error: toastError } = useToast();

  const [tab, setTab]               = useState<"available" | "my">("available");
  const [reservingId, setReservingId] = useState<string | null>(null);
  const [actionId, setActionId]     = useState<string | null>(null);
  const [pickupOtpInput, setPickupOtpInput]     = useState<Record<string, string>>({});
  const [deliveryOtpInput, setDeliveryOtpInput] = useState<Record<string, string>>({});
  const [freshPickupOtp, setFreshPickupOtp]     = useState<Record<string, string>>({});
  const [localStatus, setLocalStatus] = useState<Record<string, Partial<MyPickup>>>({});

  const getPickup = (p: MyPickup): MyPickup => ({ ...p, ...(localStatus[p.id] ?? {}) });

  const reserve = async (listingId: string, title: string) => {
    setReservingId(listingId);
    const res  = await fetch("/api/pickups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });
    const json = await res.json();
    setReservingId(null);
    if (res.ok) {
      success(`Pickup reserved! Check your email for the Pickup OTP.`);
      const pickupId = json.pickup._id;
      if (json.otp) setFreshPickupOtp(prev => ({ ...prev, [pickupId]: json.otp }));
      setTab("my");
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Failed to reserve pickup");
    }
  };

  const doAction = async (pickupId: string, action: string, otp?: string, overrides?: Partial<MyPickup>) => {
    setActionId(pickupId);
    const res  = await fetch(`/api/pickups/${pickupId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, otp }),
    });
    const json = await res.json();
    setActionId(null);
    if (res.ok) {
      success(json.message);
      if (overrides) setLocalStatus(prev => ({ ...prev, [pickupId]: { ...(prev[pickupId] ?? {}), ...overrides } }));
      startTransition(() => router.refresh());
    } else {
      toastError(json.error ?? "Action failed");
    }
  };

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(["available", "my"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-2 rounded-lg text-sm font-semibold transition-all",
              tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700")}>
            {t === "available" ? `Available (${availableListings.length})` : `My Pickups (${myPickups.length})`}
          </button>
        ))}
      </div>

      {/* ── Available tab ─────────────────────────────────────────── */}
      {tab === "available" && (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {availableListings.length === 0 ? (
            <div className="col-span-3 bg-white rounded-2xl border border-gray-100 p-14 text-center">
              <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No food available for pickup right now</p>
            </div>
          ) : availableListings.map(l => {
            const { label, urgent } = timeLeft(l.expiresAt);
            return (
              <div key={l.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col hover:shadow-md transition-shadow">
                {/* Badges */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full",
                    l.isVeg ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
                    {l.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}
                  </span>
                  <span className={cn("text-xs font-semibold flex items-center gap-1",
                    urgent ? "text-red-600" : "text-gray-500")}>
                    <Clock className="w-3 h-3" />{label}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900 mb-2">{l.title}</h3>

                <div className="space-y-1.5 text-xs text-gray-500 flex-1">
                  <p className="flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-gray-400" />
                    {l.quantity} {l.unit}
                  </p>
                  {/* Pickup location */}
                  <div className="bg-green-50 border border-green-100 rounded-lg px-3 py-2 space-y-0.5">
                    <p className="text-[11px] font-semibold text-green-700 uppercase tracking-wide">📦 Pickup from Donor</p>
                    <p className="flex items-start gap-1.5 text-green-800">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      {l.pickupAddress}, <span className="capitalize">{l.city}</span>
                    </p>
                    <p className="text-green-700">By <span className="font-medium">{l.donorName}</span></p>
                  </div>

                  {/* Delivery destination */}
                  {l.ngo ? (
                    <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 space-y-0.5">
                      <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wide">🚚 Deliver to NGO</p>
                      <p className="font-medium text-blue-900">{l.ngo.name}</p>
                      {l.ngo.address && (
                        <p className="flex items-start gap-1.5 text-blue-700">
                          <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          {l.ngo.address}{l.ngo.city ? `, ${l.ngo.city}` : ""}
                        </p>
                      )}
                      {l.ngo.phone && (
                        <p className="flex items-center gap-1.5 text-blue-600">
                          <Phone className="w-3.5 h-3.5" />{l.ngo.phone}
                        </p>
                      )}
                      {!l.ngo.address && (
                        <p className="text-blue-500 text-[11px]">Address not set — contact NGO before accepting</p>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                      <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">🚚 Delivery</p>
                      <p className="text-xs text-gray-400 mt-0.5">Not yet claimed by an NGO — you can still reserve; NGO will claim later</p>
                    </div>
                  )}
                </div>

                <Button onClick={() => reserve(l.id, l.title)}
                  isLoading={reservingId === l.id} disabled={!!reservingId || isPending}
                  size="sm" className="mt-4 w-full">
                  <Truck className="w-3.5 h-3.5" /> Accept Pickup
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── My Pickups tab ─────────────────────────────────────────── */}
      {tab === "my" && (
        <div className="space-y-4">
          {myPickups.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
              <Truck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No pickups yet — accept one from the available tab</p>
            </div>
          ) : myPickups.map(raw => {
            const p = getPickup(raw);
            const isActing = actionId === p.id;

            return (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{p.listingTitle}</p>
                    <p className="text-xs text-gray-400 mt-0.5">From {p.donorName}</p>
                  </div>
                  <span className={cn("flex-shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full",
                    statusColors[p.status] ?? "bg-gray-100 text-gray-600")}>
                    {statusLabels[p.status] ?? p.status}
                  </span>
                </div>

                {/* Step progress */}
                <StepBar status={p.status} otpVerified={p.otpVerified} deliveryOtpVerified={p.deliveryOtpVerified} />

                {/* Delivery address — always visible on active pickups */}
                <NgoAddressCard
                  ngoName={p.ngoName}
                  ngoAddress={p.ngoAddress}
                  ngoCity={p.ngoCity}
                  ngoPhone={p.ngoPhone}
                />

                {/* Pickup token */}
                <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  <QrCode className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">Pickup Token</p>
                    <p className="font-mono font-bold text-gray-900 tracking-widest">{p.pickupToken}</p>
                  </div>
                </div>

                {/* Fresh pickup OTP (one-time display) */}
                {freshPickupOtp[p.id] && !p.otpVerified && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center space-y-1">
                    <p className="text-xs font-semibold text-green-700">🔐 Step 1 — Show this to the <strong>Donor</strong></p>
                    <p className="font-mono text-3xl font-black text-green-700 tracking-widest">{freshPickupOtp[p.id]}</p>
                    <p className="text-xs text-green-500">Shown once · Also sent to your email</p>
                  </div>
                )}

                {/* STEP 1: Verify donor OTP */}
                {p.status === "reserved" && !p.otpVerified && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-600">
                      Step 1 — Show the donor your OTP, then enter the one they confirm:
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input type="text" placeholder="6-digit Donor OTP" maxLength={6}
                          value={pickupOtpInput[p.id] ?? ""}
                          onChange={e => setPickupOtpInput(prev => ({ ...prev, [p.id]: e.target.value }))}
                          className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono tracking-widest"
                        />
                      </div>
                      <Button size="sm"
                        onClick={() => doAction(p.id, "verify_otp", pickupOtpInput[p.id], { otpVerified: true })}
                        isLoading={isActing} disabled={!!actionId || isPending || (pickupOtpInput[p.id]?.length ?? 0) < 6}>
                        Verify
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Mark picked up */}
                {p.status === "reserved" && p.otpVerified && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 rounded-lg px-3 py-2">
                      <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                      Donor OTP verified ✓ — now collect the food
                    </div>
                    <Button size="sm" className="w-full"
                      onClick={() => doAction(p.id, "mark_picked_up", undefined, { status: "picked_up", pickedUpAt: new Date().toISOString() })}
                      isLoading={isActing} disabled={!!actionId || isPending}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Picked Up
                    </Button>
                  </div>
                )}

                {/* STEP 3 & 4: Delivery OTP from NGO */}
                {p.status === "picked_up" && (
                  <div className="space-y-3">
                    {!p.deliveryOtpVerified ? (
                      <div className="space-y-2">
                        <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
                          <p className="text-xs font-semibold text-orange-800 mb-1">Step 3 — Arrive at the NGO above</p>
                          <p className="text-xs text-orange-700 leading-relaxed">
                            Ask the NGO representative for their <strong>Delivery OTP</strong>.
                            They received it by email when you accepted this pickup.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-orange-400" />
                            <input type="text" placeholder="6-digit NGO Delivery OTP" maxLength={6}
                              value={deliveryOtpInput[p.id] ?? ""}
                              onChange={e => setDeliveryOtpInput(prev => ({ ...prev, [p.id]: e.target.value }))}
                              className="w-full h-10 pl-9 pr-3 rounded-xl border border-orange-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 font-mono tracking-widest"
                            />
                          </div>
                          <Button size="sm" variant="outline" className="border-orange-400 text-orange-700 hover:bg-orange-50"
                            onClick={() => doAction(p.id, "verify_delivery_otp", deliveryOtpInput[p.id], { deliveryOtpVerified: true })}
                            isLoading={isActing} disabled={!!actionId || isPending || (deliveryOtpInput[p.id]?.length ?? 0) < 6}>
                            Verify
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 rounded-lg px-3 py-2">
                          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                          NGO delivery OTP verified ✓ — food receipt confirmed
                        </div>
                        <Button size="sm" className="w-full"
                          onClick={() => doAction(p.id, "mark_delivered", undefined, { status: "delivered", deliveredAt: new Date().toISOString() })}
                          isLoading={isActing} disabled={!!actionId || isPending}>
                          <Leaf className="w-3.5 h-3.5" /> Mark as Delivered 🎉
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Delivered */}
                {p.status === "delivered" && (
                  <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-xl px-4 py-3 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Delivery complete — thank you! 🎉
                  </div>
                )}

                {/* Cancel */}
                {["reserved", "picked_up"].includes(p.status) && (
                  <button onClick={() => doAction(p.id, "cancel")} disabled={!!actionId || isPending}
                    className="w-full text-xs text-red-500 hover:text-red-700 transition-colors pt-1">
                    Cancel Pickup
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
