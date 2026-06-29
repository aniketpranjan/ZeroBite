"use client";

import { useState, useCallback } from "react";
import type { FoodAnalysisResult } from "@/lib/gemini";

type AIState =
  | { status: "idle" }
  | { status: "analyzing" }
  | { status: "success"; result: FoodAnalysisResult }
  | { status: "error";   message: string };

export function useFoodAI() {
  const [state, setState] = useState<AIState>({ status: "idle" });

  const analyze = useCallback(async (imageUrl: string) => {
    setState({ status: "analyzing" });

    try {
      // Fetch the image and turn it into a File for the API
      const imageRes = await fetch(imageUrl);
      if (!imageRes.ok) throw new Error("Failed to fetch image for analysis.");

      const blob       = await imageRes.blob();
      const mimeType   = blob.type || "image/jpeg";
      const file       = new File([blob], "food.jpg", { type: mimeType });

      const formData = new FormData();
      formData.append("file", file);

      const res  = await fetch("/api/ai/analyze-food", {
        method: "POST",
        body:   formData,
      });
      const json = await res.json();

      if (!res.ok) {
        setState({ status: "error", message: json.error ?? "Analysis failed." });
        return null;
      }

      setState({ status: "success", result: json.result });
      return json.result as FoodAnalysisResult;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Network error.";
      setState({ status: "error", message });
      return null;
    }
  }, []);

  const reset = useCallback(() => setState({ status: "idle" }), []);

  return {
    state,
    analyze,
    reset,
    isAnalyzing: state.status === "analyzing",
    result:      state.status === "success" ? state.result : null,
    error:       state.status === "error"   ? state.message : null,
  };
}
