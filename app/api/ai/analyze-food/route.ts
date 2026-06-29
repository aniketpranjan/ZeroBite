import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { analyzeFoodImage } from "@/lib/gemini";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES     = 10 * 1024 * 1024; // 10 MB — Gemini inline limit

/**
 * POST /api/ai/analyze-food
 *
 * Accepts multipart/form-data with a single "file" field.
 * Returns a FoodAnalysisResult JSON object.
 * Auth required — only logged-in donors (or any role) can use this.
 */
export async function POST(req: Request) {
  try {
    // Auth guard
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Gemini key check
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "AI analysis is not configured (GEMINI_API_KEY missing)." },
        { status: 503 }
      );
    }

    // Parse multipart form
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload a JPEG, PNG, or WebP image." },
        { status: 415 }
      );
    }

    // Validate size
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Please upload an image under 10 MB." },
        { status: 413 }
      );
    }

    // Convert to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64      = Buffer.from(arrayBuffer).toString("base64");

    // Call Gemini
    const result = await analyzeFoodImage(base64, file.type);

    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[AI_ANALYZE_FOOD]", message);

    // Surface quota / key errors clearly
    if (message.includes("API_KEY") || message.includes("PERMISSION_DENIED")) {
      return NextResponse.json(
        { error: "Invalid or missing Gemini API key." },
        { status: 503 }
      );
    }
    if (message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
      return NextResponse.json(
        { error: "Gemini API quota exceeded. Please try again later." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "AI analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
