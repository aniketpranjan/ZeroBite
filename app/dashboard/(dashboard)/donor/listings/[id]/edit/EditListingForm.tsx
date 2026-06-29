"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Sparkles, RefreshCw, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button }          from "@/components/ui/button";
import { Input }           from "@/components/ui/input";
import { FormField }       from "@/components/ui/form-field";
import { ImageUpload }     from "@/components/ui/image-upload";
import { AIFreshnessCard } from "@/components/ui/ai-freshness-card";
import { useToast }        from "@/components/ui/toast";
import { useFoodAI }       from "@/hooks/useFoodAI";
import { cn }              from "@/lib/utils";
import { SuccessAnimation } from "@/components/ui/success-animation";
import { inferIsVeg }      from "@/lib/isVeg";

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
  title:         z.string().min(3, "Title must be at least 3 characters").max(100),
  description:   z.string().min(10, "Please describe the food in more detail").max(500),
  category:      z.enum(["cooked", "raw", "packaged", "dairy", "bakery", "fruits_vegetables", "other"]),
  quantity:      z.string().min(1, "Quantity is required")
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0.1, "Enter a valid quantity (min 0.1)"),
  unit:          z.string().min(1),
  expiresAt:     z.string().min(1, "Pickup deadline is required")
    .refine((v) => { const d = new Date(v); return !isNaN(d.getTime()) && d > new Date(); }, "Deadline must be in the future"),
  pickupAddress: z.string().min(5, "Enter the full pickup address").max(200),
  city:          z.string().min(2, "City is required").max(50),
  notes:         z.string().max(300).optional(),
});

type FormData = z.infer<typeof schema>;

// Format datetime-local value from ISO string
function toDatetimeLocal(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface Props {
  listing: {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    expiresAt: string;
    pickupAddress: string;
    city: string;
    notes?: string | null;
    images: string[];
  };
}

export default function EditListingForm({ listing }: Props) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [images, setImages]   = useState<string[]>(listing.images ?? []);
  const [saved, setSaved]     = useState(false);
  const [aiDismissed, setAiDismissed] = useState(false);

  const { analyze, reset: resetAI, isAnalyzing, result: aiResult, error: aiError } = useFoodAI();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title:         listing.title,
      description:   listing.description,
      category:      listing.category as FormData["category"],
      quantity:      String(listing.quantity),
      unit:          listing.unit,
      expiresAt:     toDatetimeLocal(listing.expiresAt),
      pickupAddress: listing.pickupAddress,
      city:          listing.city,
      notes:         listing.notes ?? "",
    },
  });

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setAiDismissed(false);
    const res = await analyze(images[0]);
    if (!res) return;
    if (res.foodName && res.foodName !== "Unknown")
      setValue("title", res.foodName, { shouldValidate: true });
    if (res.description) {
      let desc = res.description;
      if (res.allergens.length > 0) desc += ` Allergens: ${res.allergens.join(", ")}.`;
      setValue("description", desc.slice(0, 500), { shouldValidate: true });
    }
    const catMap: Record<string, string> = {
      cooked:"cooked", raw:"raw", packaged:"packaged", dairy:"dairy",
      bakery:"bakery", fruits_vegetables:"fruits_vegetables", other:"other",
    };
    setValue("category", (catMap[res.category] ?? "other") as FormData["category"], { shouldValidate: true });
    // Apply same isVeg correction: dairy always veg, then name-based inference
    let correctedIsVeg = typeof res.isVeg === "boolean" ? res.isVeg : true;
    if (res.category === "dairy") correctedIsVeg = true;
    const inferred = inferIsVeg(res.foodName ?? "");
    if (inferred !== null) correctedIsVeg = inferred;
    // Note: EditListingForm doesn't have an isVeg field — correction only used for display
    const numMatch = res.estimatedQuantity.match(/[\d.]+/);
    if (numMatch) {
      setValue("quantity", numMatch[0], { shouldValidate: true });
      const lower = res.estimatedQuantity.toLowerCase();
      if (lower.includes("kg")) setValue("unit", "kg");
      else if (lower.includes("litre")) setValue("unit", "litres");
    }
    if (res.estimatedSafeHours > 0) {
      const h = Math.max(1, Math.min(72, res.estimatedSafeHours));
      const d = new Date(Date.now() + h * 3_600_000);
      const p = (n: number) => String(n).padStart(2, "0");
      setValue("expiresAt",
        `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`,
        { shouldValidate: true });
    }
    if (res.storageRecommendation)
      setValue("notes", res.storageRecommendation.slice(0, 300));
  };

  const onSubmit = async (data: FormData) => {
    const res = await fetch(`/api/listings/${listing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        quantity: parseFloat(data.quantity),
        images,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toastError(json.error ?? "Failed to save. Please try again.");
    } else {
      success("Listing updated successfully!");
      setSaved(true);
      setTimeout(() => router.push("/dashboard/donor/listings"), 1500);
    }
  };

  if (saved) {
    return (
      <SuccessAnimation
        title="Listing Updated!"
        message="Redirecting to your listings…"
      />
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 lg:p-8">
      <Link
        href="/dashboard/donor/listings"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to My Listings
      </Link>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField label="Food Title" error={errors.title?.message} htmlFor="title" required>
          <Input id="title" placeholder="e.g. 45 kg biryani from wedding"
            error={errors.title?.message} {...register("title")} />
        </FormField>

        <FormField label="Description" error={errors.description?.message} htmlFor="description" required>
          <textarea id="description" rows={3}
            placeholder="Describe the food, packaging, any allergens, etc."
            className={`w-full rounded-xl border px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${errors.description ? "border-red-400" : "border-gray-200 hover:border-gray-300"}`}
            {...register("description")}
          />
          {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
        </FormField>

        <FormField label="Food Category" error={errors.category?.message} htmlFor="category" required>
          <select id="category"
            className={`w-full h-11 rounded-xl border px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${errors.category ? "border-red-400" : "border-gray-200"}`}
            {...register("category")}>
            {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </FormField>

        <div className="grid grid-cols-2 gap-4">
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
        </div>

        <FormField label="Pickup Deadline" error={errors.expiresAt?.message} htmlFor="expiresAt"
          required hint="NGOs must collect before this time">
          <Input id="expiresAt" type="datetime-local"
            error={errors.expiresAt?.message} {...register("expiresAt")} />
        </FormField>

        <FormField label="Pickup Address" error={errors.pickupAddress?.message} htmlFor="pickupAddress" required>
          <Input id="pickupAddress" placeholder="Full address for pickup"
            error={errors.pickupAddress?.message} {...register("pickupAddress")} />
        </FormField>

        <FormField label="City" error={errors.city?.message} htmlFor="city" required>
          <Input id="city" placeholder="e.g. Mumbai"
            error={errors.city?.message} {...register("city")} />
        </FormField>

        <FormField label="Additional Notes" htmlFor="notes" hint="Optional — special instructions for NGO">
          <Input id="notes" placeholder="e.g. Call before arriving, use back entrance"
            {...register("notes")} />
        </FormField>

        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">
            Food Photos <span className="text-gray-400 font-normal text-xs">(optional, up to 4)</span>
          </p>
          <ImageUpload
            value={images}
            onChange={(urls) => {
              setImages(urls);
              if (urls.length === 0) { resetAI(); setAiDismissed(false); }
            }}
            maxImages={4}
            disabled={isSubmitting}
          />

          {/* Analyze button */}
          {images.length > 0 && !isAnalyzing && !aiResult && (
            <button
              type="button"
              onClick={handleAnalyze}
              className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:from-violet-700 hover:to-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              Re-analyze with AI
            </button>
          )}

          {/* Loading */}
          {isAnalyzing && (
            <div className="flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-xl px-4 py-3">
              <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-violet-800">Gemini is analyzing your food…</p>
                <p className="text-xs text-violet-600 mt-0.5">Detecting freshness, category, allergens</p>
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
              <button type="button" onClick={() => { resetAI(); handleAnalyze(); }}
                className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900">
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          {/* Freshness card */}
          {aiResult && !aiDismissed && (
            <AIFreshnessCard result={aiResult} onDismiss={() => setAiDismissed(true)} />
          )}

          {/* Re-analyze after dismiss */}
          {aiDismissed && images.length > 0 && (
            <button type="button"
              onClick={() => { resetAI(); setAiDismissed(false); handleAnalyze(); }}
              className="inline-flex items-center gap-1.5 text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors">
              <RefreshCw className="w-3 h-3" /> Re-analyze image
            </button>
          )}
        </div>

        {/* Auto-fill notice */}
        {aiResult && !aiDismissed && (
          <div className="flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-xl px-4 py-2.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-600 flex-shrink-0" />
            <p className="text-xs text-violet-700 font-medium">
              Form updated by Gemini AI — review and adjust before saving
            </p>
          </div>
        )}

        <Button type="submit" size="lg" className="w-full mt-2" isLoading={isSubmitting}>
          Save Changes
        </Button>
      </form>
    </div>
  );
}
