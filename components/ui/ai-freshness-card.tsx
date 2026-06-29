"use client";

import {
  Sparkles, ShieldCheck, ShieldAlert, Clock,
  Thermometer, AlertTriangle, Leaf, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FoodAnalysisResult } from "@/lib/gemini";

interface AIFreshnessCardProps {
  result: FoodAnalysisResult;
  onDismiss?: () => void;
}

function FreshnessRing({ pct }: { pct: number }) {
  const r   = 30;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ;
  const color =
    pct >= 70 ? "#16a34a" :
    pct >= 40 ? "#d97706" :
                "#dc2626";

  return (
    <svg width="80" height="80" viewBox="0 0 80 80" className="flex-shrink-0">
      {/* Track */}
      <circle cx="40" cy="40" r={r} fill="none" stroke="#f3f4f6" strokeWidth="8" />
      {/* Progress */}
      <circle
        cx="40" cy="40" r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${fill} ${circ}`}
        strokeDashoffset={circ / 4}   /* start at top */
        transform="rotate(-90 40 40)"
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
      <text x="40" y="44" textAnchor="middle" fontSize="15" fontWeight="700" fill={color}>
        {pct}%
      </text>
    </svg>
  );
}

function safeUntilLabel(hours: number): string {
  if (hours <= 0) return "No longer safe";
  if (hours < 1)  return "< 1 hour";
  if (hours < 24) return `~${hours}h`;
  const days = Math.floor(hours / 24);
  const rem  = hours % 24;
  return rem > 0 ? `${days}d ${rem}h` : `${days} day${days > 1 ? "s" : ""}`;
}

export function AIFreshnessCard({ result, onDismiss }: AIFreshnessCardProps) {
  const {
    freshnessPercentage: fp,
    estimatedSafeHours,
    confidenceScore,
    storageRecommendation,
    visibleSpoilage,
    allergens,
    foodName,
  } = result;

  const isWarn    = fp < 50;
  const isCritical= fp < 20 || visibleSpoilage;

  return (
    <div
      className={cn(
        "rounded-2xl border p-5 space-y-4 relative",
        isCritical ? "bg-red-50 border-red-200"  :
        isWarn     ? "bg-amber-50 border-amber-200" :
                     "bg-green-50 border-green-200"
      )}
      role="region"
      aria-label="AI Freshness Analysis"
    >
      {/* Dismiss */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-white/60 transition-colors"
          aria-label="Dismiss AI analysis"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Header */}
      <div className="flex items-center gap-2">
        <div className={cn(
          "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0",
          isCritical ? "bg-red-100"    :
          isWarn     ? "bg-amber-100"  :
                       "bg-green-100"
        )}>
          <Sparkles className={cn(
            "w-4 h-4",
            isCritical ? "text-red-600"   :
            isWarn     ? "text-amber-600" :
                         "text-green-600"
          )} />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Gemini AI Analysis
          </p>
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-gray-900 leading-tight">{foodName}</p>
            {"isVeg" in result && (
              <span className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0",
                result.isVeg ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              )}>
                {result.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main stats row */}
      <div className="flex items-center gap-5">
        <FreshnessRing pct={fp} />

        <div className="flex-1 grid grid-cols-2 gap-3">
          {/* Safe until */}
          <div className="bg-white/70 rounded-xl px-3 py-2.5">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Safe for</span>
            </div>
            <p className="text-sm font-bold text-gray-900">
              {safeUntilLabel(estimatedSafeHours)}
            </p>
          </div>

          {/* Confidence */}
          <div className="bg-white/70 rounded-xl px-3 py-2.5">
            <div className="flex items-center gap-1.5 mb-0.5">
              {confidenceScore >= 70
                ? <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                : <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
              }
              <span className="text-xs text-gray-500">Confidence</span>
            </div>
            <p className="text-sm font-bold text-gray-900">{confidenceScore}%</p>
          </div>

          {/* Storage */}
          <div className="bg-white/70 rounded-xl px-3 py-2.5 col-span-2">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Thermometer className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Storage</span>
            </div>
            <p className="text-xs text-gray-700 leading-snug">{storageRecommendation}</p>
          </div>
        </div>
      </div>

      {/* Allergens */}
      {allergens.length > 0 && (
        <div className="flex items-start gap-2">
          <Leaf className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
          <div>
            <span className="text-xs font-semibold text-orange-700">Allergens detected: </span>
            <span className="text-xs text-orange-600">{allergens.join(", ")}</span>
          </div>
        </div>
      )}

      {/* Warning banner */}
      {isWarn && (
        <div className={cn(
          "flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-sm",
          isCritical
            ? "bg-red-100 text-red-800 border border-red-200"
            : "bg-amber-100 text-amber-800 border border-amber-200"
        )}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed">
            {isCritical
              ? visibleSpoilage
                ? "Visible spoilage detected. Do NOT list this food for donation."
                : "Freshness is critically low. Please inspect before listing."
              : "Freshness is below 50%. Ensure food is safe and set a short pickup deadline."
            }
          </p>
        </div>
      )}
    </div>
  );
}
