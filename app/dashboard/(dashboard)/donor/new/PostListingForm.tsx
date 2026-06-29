"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft, CheckCircle2, Sparkles,
  RefreshCw, AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { Button }           from "@/components/ui/button";
import { Input }            from "@/components/ui/input";
import { FormField }        from "@/components/ui/form-field";
import { ImageUpload }      from "@/components/ui/image-upload";
import { AIFreshnessCard }  from "@/components/ui/ai-freshness-card";
import { useFoodAI }        from "@/hooks/useFoodAI";
import { cn }               from "@/lib/utils";
import { SuccessAnimation } from "@/components/ui/success-animation";
import { inferIsVeg }       from "@/lib/isVeg";

// ── Map Gemini category → form category ────────────────────────────────────────
const geminiToCategoryValue: Record<string, string> = {
  cooked:           "cooked",
  raw:              "raw",
  packaged:         "packaged",
  dairy:            "dairy",
  bakery:           "bakery",
  fruits_vegetables:"fruits_vegetables",
  other:            "other",
};

const categories = [
  { value: "cooked",            label: "🍛 Cooked Food" },
  { value: "raw",               label: "🥩 Raw Ingredients" },
  { value: "packaged",          label: "📦 Packaged / Sealed" },
  { value: "dairy",             label: "🥛 Dairy Products" },
  { value: "bakery",            label: "🥖 Bakery Items" },
  { value: "fruits_vegetables", label: "🥦 Fruits & Vegetables" },
  { value: "other",             label: "📋 Other" },
];

const units = ["kg", "litres", "pieces", "boxes", "packets", "servings"];

const schema = z.object({
  title:            z.string().min(3, "Title must be at least 3 characters").max(100),
  description:      z.string().min(10, "Please describe the food").max(500),
  category:         z.enum(["cooked","raw","packaged","dairy","bakery","fruits_vegetables","other"]),
  isVeg:            z.boolean(),
  quantity:         z.string().min(1,"Quantity is required")
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0.1, "Min 0.1"),
  numberOfMeals:    z.string().optional()
    .refine((v) => !v || (!isNaN(parseInt(v)) && parseInt(v) >= 0), "Enter a valid number"),
  unit:             z.string().min(1),
  expiresAt:        z.string().min(1, "Pickup deadline is required")
    .refine((v) => { const d = new Date(v); return !isNaN(d.getTime()) && d > new Date(); },
      "Deadline must be in the future"),
  pickupStartTime:  z.string().optional(),
  pickupEndTime:    z.string().optional(),
  pickupAddress:    z.string().min(5, "Enter the full pickup address").max(200),
  city:             z.string().min(2, "City is required").max(50),
  notes:            z.string().max(300).optional(),
});

type FormData = z.infer<typeof schema>;

// Build a datetime-local string N hours from now
function hoursFromNow(h: number): string {
  const d   = new Date(Date.now() + h * 3_600_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Extract first numeric value from a string like "2-3 kg" → "2"
function extractNumber(str: string): string {
  const m = str.match(/[\d.]+/);
  return m ? m[0] : "";
}

export default function PostListingForm() {
  const router = useRouter();
  const [success, setSuccess]         = useState(false);
  const [serverError, setServerError] = useState("");
  const [images, setImages]           = useState<string[]>([]);
  const [aiDismissed, setAiDismissed] = useState(false);
  const [isVeg, setIsVeg]             = useState(true);

  const { analyze, reset: resetAI, isAnalyzing, result: aiResult, error: aiError } = useFoodAI();

  // Check for event context from URL (one-click from event page)
  const searchParams = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search)
    : null;
  const eventId    = searchParams?.get("eventId")    ?? "";
  const eventTitle = searchParams?.get("eventTitle") ?? "";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      unit: "kg", category: "cooked", isVeg: true,
      title: eventTitle ? `Surplus food from ${eventTitle}` : "",
    },
  });

  // ── Auto-fill the form from AI result ────────────────────────────────────────
  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setAiDismissed(false);

    const res = await analyze(images[0]);
    if (!res) return;

    // Fill title
    if (res.foodName && res.foodName !== "Unknown") {
      setValue("title", res.foodName, { shouldValidate: true });
    }

    // Fill description
    if (res.description) {
      let desc = res.description;
      // Append allergens to notes/description if detected
      if (res.allergens.length > 0) {
        desc += ` Possible allergens: ${res.allergens.join(", ")}.`;
      }
      setValue("description", desc.slice(0, 500), { shouldValidate: true });
    }

    // Fill category
    const cat = geminiToCategoryValue[res.category] ?? "other";
    setValue("category", cat as FormData["category"], { shouldValidate: true });

    // Set isVeg — apply same correction logic as the server
    // dairy category always veg; then check food name inference
    let correctedIsVeg = typeof res.isVeg === "boolean" ? res.isVeg : true;
    if (res.category === "dairy") correctedIsVeg = true;
    const inferred = inferIsVeg(res.foodName ?? "");
    if (inferred !== null) correctedIsVeg = inferred;
    setIsVeg(correctedIsVeg);
    setValue("isVeg", correctedIsVeg, { shouldValidate: true });

    // Fill quantity (extract number from "2-3 kg")
    const qty = extractNumber(res.estimatedQuantity);
    if (qty) {
      setValue("quantity", qty, { shouldValidate: true });
      // Detect unit from quantity string
      const lower = res.estimatedQuantity.toLowerCase();
      if      (lower.includes("kg"))     setValue("unit", "kg");
      else if (lower.includes("litre"))  setValue("unit", "litres");
      else if (lower.includes("piece"))  setValue("unit", "pieces");
    }

    // Set pickup deadline from estimatedSafeHours (cap at 72 h, min 1 h)
    if (res.estimatedSafeHours > 0) {
      const hours = Math.max(1, Math.min(72, res.estimatedSafeHours));
      setValue("expiresAt", hoursFromNow(hours), { shouldValidate: true });
    }

    // Put storage recommendation in notes
    if (res.storageRecommendation) {
      setValue("notes", res.storageRecommendation.slice(0, 300));
    }
  };

  // ── Form submit ───────────────────────────────────────────────────────────────
  const onSubmit = async (data: FormData) => {
    setServerError("");
    try {
      const res = await fetch("/api/listings", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          ...data,
          quantity: parseFloat(data.quantity),
          numberOfMeals: data.numberOfMeals ? parseInt(data.numberOfMeals) : 0,
          isVeg,
          pickupStartTime: data.pickupStartTime || undefined,
          pickupEndTime:   data.pickupEndTime   || undefined,
          images,
          ...(eventId && { eventId }),
          // Persist AI analysis so NGOs can see freshness on browse cards
          ...(aiResult && {
            aiAnalysis: {
              freshnessPercentage:   aiResult.freshnessPercentage,
              estimatedSafeHours:    aiResult.estimatedSafeHours,
              confidenceScore:       aiResult.confidenceScore,
              storageRecommendation: aiResult.storageRecommendation,
              visibleSpoilage:       aiResult.visibleSpoilage,
              allergens:             aiResult.allergens,
            },
          }),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || "Failed to post listing. Please try again.");
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard/donor/listings"), 1800);
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  };

  // ── Success screen ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <SuccessAnimation
        title="Listing Posted!"
        message="NGOs in your area have been notified. Redirecting to your listings…"
      />
    );
  }

  const showAnalyzeBtn  = images.length > 0 && !isAnalyzing && !aiResult;
  const showFreshnessCard = aiResult && !aiDismissed;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 lg:p-8">
      <Link
        href="/dashboard/donor"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Dashboard
      </Link>

      {serverError && (
        <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm" role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

        {/* ── Photo upload + AI section ──────────────────────────────── */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">
            Food Photos{" "}
            <span className="text-gray-400 font-normal text-xs">(optional, up to 4)</span>
          </p>

          <ImageUpload
            value={images}
            onChange={(urls) => {
              setImages(urls);
              // Reset AI if images change
              if (urls.length === 0) { resetAI(); setAiDismissed(false); }
            }}
            maxImages={4}
            disabled={isSubmitting}
          />

          {/* Analyze button */}
          {showAnalyzeBtn && (
            <button
              type="button"
              onClick={handleAnalyze}
              className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:from-violet-700 hover:to-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              Analyze with AI — Auto-fill Form
            </button>
          )}

          {/* Loading state */}
          {isAnalyzing && (
            <div className="flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-xl px-4 py-3">
              <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-violet-800">Gemini is analyzing your food…</p>
                <p className="text-xs text-violet-600 mt-0.5">Detecting freshness, category, allergens and more</p>
              </div>
            </div>
          )}

          {/* AI error */}
          {aiError && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-red-700">Analysis failed</p>
                <p className="text-xs text-red-600 mt-0.5">{aiError}</p>
              </div>
              <button
                type="button"
                onClick={() => { resetAI(); handleAnalyze(); }}
                className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* Freshness card */}
          {showFreshnessCard && (
            <AIFreshnessCard
              result={aiResult}
              onDismiss={() => setAiDismissed(true)}
            />
          )}

          {/* Re-analyze after dismiss */}
          {aiDismissed && images.length > 0 && (
            <button
              type="button"
              onClick={() => { resetAI(); setAiDismissed(false); handleAnalyze(); }}
              className="inline-flex items-center gap-1.5 text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Re-analyze image
            </button>
          )}
        </div>

        {/* AI auto-fill notice */}
        {aiResult && !aiDismissed && (
          <div className="flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-xl px-4 py-2.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-600 flex-shrink-0" />
            <p className="text-xs text-violet-700 font-medium">
              Form auto-filled by Gemini AI — review and adjust before posting
            </p>
          </div>
        )}

        {/* ── Form fields ────────────────────────────────────────────── */}
        <FormField label="Food Title" error={errors.title?.message} htmlFor="title" required>
          <Input id="title" placeholder="e.g. 45 kg biryani from wedding"
            error={errors.title?.message} {...register("title")} />
        </FormField>

        <FormField label="Description" error={errors.description?.message} htmlFor="description" required>
          <textarea id="description" rows={3}
            placeholder="Describe the food, packaging, any allergens, etc."
            className={cn(
              "w-full rounded-xl border px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors",
              errors.description ? "border-red-400" : "border-gray-200 hover:border-gray-300"
            )}
            {...register("description")}
          />
          {errors.description && (
            <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>
          )}
        </FormField>

        {/* Veg / Non-Veg toggle */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-gray-700">
            Food Type <span className="text-red-500">*</span>
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { setIsVeg(true); setValue("isVeg", true); }}
              className={cn(
                "flex items-center justify-center gap-2 h-11 rounded-xl border-2 text-sm font-semibold transition-all",
                isVeg
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              )}>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
              Vegetarian
            </button>
            <button
              type="button"
              onClick={() => { setIsVeg(false); setValue("isVeg", false); }}
              className={cn(
                "flex items-center justify-center gap-2 h-11 rounded-xl border-2 text-sm font-semibold transition-all",
                !isVeg
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              )}>
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
              Non-Vegetarian
            </button>
          </div>
        </div>

        <FormField label="Food Category" error={errors.category?.message} htmlFor="category" required>
          <select id="category"
            className={cn(
              "w-full h-11 rounded-xl border px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors",
              errors.category ? "border-red-400" : "border-gray-200"
            )}
            {...register("category")}>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </FormField>

        {/* Quantity + Unit + Estimated Meals */}
        <div className="grid grid-cols-3 gap-3">
          <FormField label="Quantity" error={errors.quantity?.message} htmlFor="quantity" required>
            <Input id="quantity" type="number" step="0.1" min="0.1" placeholder="45"
              error={errors.quantity?.message} {...register("quantity")} />
          </FormField>
          <FormField label="Unit" error={errors.unit?.message} htmlFor="unit" required>
            <select id="unit"
              className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              {...register("unit")}>
              {units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </FormField>
          <FormField label="Est. Meals" htmlFor="numberOfMeals" hint="Optional">
            <Input id="numberOfMeals" type="number" min="0" placeholder="30"
              {...register("numberOfMeals")} />
          </FormField>
        </div>

        {/* Pickup window */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Pickup From" htmlFor="pickupStartTime" hint="Optional">
            <Input id="pickupStartTime" type="datetime-local" {...register("pickupStartTime")} />
          </FormField>
          <FormField label="Pickup Until" htmlFor="pickupEndTime" hint="Optional">
            <Input id="pickupEndTime" type="datetime-local" {...register("pickupEndTime")} />
          </FormField>
        </div>

        <FormField label="Expiry / Last Pickup Deadline" error={errors.expiresAt?.message} htmlFor="expiresAt"
          required hint="Food must be collected before this time">
          <Input id="expiresAt" type="datetime-local"
            error={errors.expiresAt?.message} {...register("expiresAt")} />
        </FormField>

        <FormField label="Pickup Address" error={errors.pickupAddress?.message}
          htmlFor="pickupAddress" required>
          <Input id="pickupAddress" placeholder="Full address for pickup"
            error={errors.pickupAddress?.message} {...register("pickupAddress")} />
        </FormField>

        <FormField label="City" error={errors.city?.message} htmlFor="city" required>
          <Input id="city" placeholder="e.g. Mumbai"
            error={errors.city?.message} {...register("city")} />
        </FormField>

        <FormField label="Additional Notes" error={errors.notes?.message} htmlFor="notes"
          hint="Optional — special instructions for NGO">
          <Input id="notes" placeholder="e.g. Call before arriving, use back entrance"
            {...register("notes")} />
        </FormField>

        <Button type="submit" size="lg" className="w-full mt-2" isLoading={isSubmitting}>
          Post Listing
        </Button>
      </form>
    </div>
  );
}
