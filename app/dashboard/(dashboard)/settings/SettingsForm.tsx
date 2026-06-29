"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User, Mail, Phone, Shield, LogOut,
  CheckCircle2, Eye, EyeOff, AlertCircle,
  Building2, MapPin, Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

// ── Schemas ───────────────────────────────────────────────────────────────────
const profileSchema = z.object({
  name:             z.string().min(2, "Name must be at least 2 characters").max(60),
  phone:            z.string().optional().refine(
    v => !v || /^[+]?[\d\s\-()]{7,15}$/.test(v), "Enter a valid phone number"
  ),
  organizationName: z.string().max(100).optional(),
  address:          z.string().max(300).optional(),
  city:             z.string().max(60).optional(),
  vegPreference:    z.enum(["veg", "non-veg", "both"]).optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword:     z.string().min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[0-9]/, "Must include a number"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match", path: ["confirmPassword"],
});

type ProfileInput  = z.infer<typeof profileSchema>;
type PasswordInput = z.infer<typeof passwordSchema>;

// ── Role labels ───────────────────────────────────────────────────────────────
const roleLabels: Record<string, { label: string; color: string }> = {
  donor:     { label: "Food Donor",    color: "bg-blue-100 text-blue-700" },
  ngo:       { label: "NGO Partner",   color: "bg-orange-100 text-orange-700" },
  volunteer: { label: "Volunteer",     color: "bg-blue-100 text-blue-700" },
  admin:     { label: "Administrator", color: "bg-purple-100 text-purple-700" },
};

interface Props {
  user: {
    name: string; email: string; role: string; image: string | null;
    phone: string; organizationName: string;
    address: string; city: string;
    vegPreference?: "veg" | "non-veg" | "both";
  };
}

export default function SettingsForm({ user }: Props) {
  const router = useRouter();
  const role   = roleLabels[user.role] ?? roleLabels.donor;

  const [profileSaved,  setProfileSaved]  = useState(false);
  const [profileError,  setProfileError]  = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showCurrent,   setShowCurrent]   = useState(false);
  const [showNew,       setShowNew]       = useState(false);
  const [showConfirm,   setShowConfirm]   = useState(false);

  // ── Profile form ─────────────────────────────────────────────────────────
  const {
    register: rp,
    handleSubmit: hp,
    formState: { errors: pe, isSubmitting: ps },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name:             user.name,
      phone:            user.phone,
      organizationName: user.organizationName,
      address:          user.address,
      city:             user.city,
      vegPreference:    user.vegPreference ?? "both",
    },
  });

  const onProfileSubmit = async (data: ProfileInput) => {
    setProfileError(""); setProfileSaved(false);
    const res  = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) { setProfileError(json.error ?? "Failed to save."); }
    else { setProfileSaved(true); setTimeout(() => setProfileSaved(false), 3000); router.refresh(); }
  };

  // ── Password form ─────────────────────────────────────────────────────────
  const {
    register: rpwd,
    handleSubmit: hpwd,
    reset: resetPwd,
    formState: { errors: pwe, isSubmitting: pws },
  } = useForm<PasswordInput>({ resolver: zodResolver(passwordSchema) });

  const onPasswordSubmit = async (data: PasswordInput) => {
    setPasswordError(""); setPasswordSaved(false);
    const res  = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) { setPasswordError(json.error ?? "Failed to change password."); }
    else { setPasswordSaved(true); resetPwd(); setTimeout(() => setPasswordSaved(false), 3000); }
  };

  return (
    <div className="space-y-5">

      {/* ── Profile card ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-gray-400" />
          Profile Information
        </h2>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {user.name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <Mail className="w-3 h-3" />{user.email}
            </p>
          </div>
        </div>

        <form onSubmit={hp(onProfileSubmit)} noValidate className="space-y-4">
          {/* Name */}
          <FormField label="Full Name" error={pe.name?.message} htmlFor="s-name" required>
            <Input id="s-name" placeholder="Your full name" error={pe.name?.message} {...rp("name")} />
          </FormField>

          {/* Organization name — for NGO and Donor */}
          {(user.role === "ngo" || user.role === "donor") && (
            <FormField
              label={user.role === "ngo" ? "Organization / NGO Name" : "Organization / Business Name"}
              htmlFor="s-org"
              hint={user.role === "ngo" ? "Shown to volunteers as delivery destination" : "Optional"}
            >
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <Input id="s-org" placeholder={user.role === "ngo" ? "Asha Foundation" : "Hotel Grand Meridian"}
                  className="pl-9" {...rp("organizationName")} />
              </div>
            </FormField>
          )}

          {/* Phone */}
          <FormField label="Phone Number" error={pe.phone?.message} htmlFor="s-phone" hint="Used for pickup coordination">
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <Input id="s-phone" type="tel" placeholder="+91 98765 43210" className="pl-9"
                error={pe.phone?.message} {...rp("phone")} />
            </div>
          </FormField>

          {/* Address — critical for NGO (volunteers need this to deliver) */}
          <FormField
            label="Street Address"
            htmlFor="s-address"
            hint={user.role === "ngo"
              ? "⭐ Required — volunteers need this to deliver food to you"
              : "Optional — helps with location-based matching"}
          >
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <Input id="s-address"
                placeholder={user.role === "ngo" ? "123 Gandhi Nagar, Sector 5" : "Your full address"}
                className="pl-9" {...rp("address")} />
            </div>
          </FormField>

          {/* City */}
          <FormField label="City" htmlFor="s-city" hint="Used for listing filters and volunteer routing">
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <Input id="s-city" placeholder="e.g. Mumbai" className="pl-9" {...rp("city")} />
            </div>
          </FormField>

          {/* Food preference — for NGO and volunteer */}
          {(user.role === "ngo" || user.role === "volunteer") && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-gray-700">
                Food Preference
                <span className="ml-1 text-xs text-gray-400 font-normal">
                  (filter listings shown to you)
                </span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { v: "veg",     label: "🟢 Veg Only" },
                  { v: "non-veg", label: "🔴 Non-Veg" },
                  { v: "both",    label: "🟡 Both" },
                ].map(({ v, label }) => (
                  <label key={v}
                    className="flex items-center gap-2 p-2.5 rounded-xl border-2 cursor-pointer transition-all has-[:checked]:border-green-500 has-[:checked]:bg-green-50 border-gray-200 hover:border-gray-300">
                    <input type="radio" value={v} className="sr-only" {...rp("vegPreference")} />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* NGO address reminder banner */}
          {user.role === "ngo" && !user.address && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 leading-relaxed">
                <strong>Address not set!</strong> Volunteers cannot see where to deliver your claimed food.
                Please add your street address and city above.
              </p>
            </div>
          )}

          {profileError && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{profileError}
            </div>
          )}
          {profileSaved && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 px-4 py-2.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />Profile saved successfully!
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={ps}>Save Changes</Button>
        </form>
      </div>

      {/* ── Change password ───────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-gray-400" />
          Change Password
        </h2>
        <form onSubmit={hpwd(onPasswordSubmit)} noValidate className="space-y-4">
          <FormField label="Current Password" error={pwe.currentPassword?.message} htmlFor="cur-pwd" required>
            <div className="relative">
              <Input id="cur-pwd" type={showCurrent ? "text" : "password"} placeholder="Current password"
                className="pr-11" error={pwe.currentPassword?.message} autoComplete="current-password" {...rpwd("currentPassword")} />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField label="New Password" error={pwe.newPassword?.message} htmlFor="new-pwd" required>
            <div className="relative">
              <Input id="new-pwd" type={showNew ? "text" : "password"} placeholder="New password"
                className="pr-11" error={pwe.newPassword?.message} autoComplete="new-password" {...rpwd("newPassword")} />
              <button type="button" onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField label="Confirm New Password" error={pwe.confirmPassword?.message} htmlFor="conf-pwd" required>
            <div className="relative">
              <Input id="conf-pwd" type={showConfirm ? "text" : "password"} placeholder="Repeat new password"
                className="pr-11" error={pwe.confirmPassword?.message} autoComplete="new-password" {...rpwd("confirmPassword")} />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          {passwordError && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{passwordError}
            </div>
          )}
          {passwordSaved && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 px-4 py-2.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />Password changed successfully!
            </div>
          )}
          <Button type="submit" variant="outline" className="w-full" isLoading={pws}>Change Password</Button>
        </form>
      </div>

      {/* ── Role card ─────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-gray-400" />Account Role
        </h2>
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Your current role on ZeroBite</p>
          <span className={cn("text-xs font-semibold px-3 py-1 rounded-full", role.color)}>{role.label}</span>
        </div>
        <p className="text-xs text-gray-400">To change your role, please contact support.</p>
      </div>

      {/* ── Sign out ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-red-100 p-6 space-y-3">
        <h2 className="text-sm font-bold text-red-700 flex items-center gap-2">
          <LogOut className="w-4 h-4" />Sign Out
        </h2>
        <p className="text-sm text-gray-500">You&apos;ll be redirected to the home page.</p>
        <button onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full h-11 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-colors cursor-pointer">
          Sign out of ZeroBite
        </button>
      </div>

    </div>
  );
}
