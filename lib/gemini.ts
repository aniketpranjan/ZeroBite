import { GoogleGenerativeAI, type Part } from "@google/generative-ai";
// inferIsVeg is defined below for server-side use.
// For client components, import from "@/lib/isVeg" instead.

// ── Singleton ──────────────────────────────────────────────────────────────────
let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set in environment variables.");
  }
  if (!client) {
    client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return client;
}

// ── Response type ──────────────────────────────────────────────────────────────
export interface FoodAnalysisResult {
  foodName:               string;
  category:               "cooked" | "raw" | "packaged" | "dairy" | "bakery" | "fruits_vegetables" | "other";
  isVeg:                  boolean;  // true = vegetarian, false = contains meat/fish/eggs
  description:            string;
  estimatedQuantity:      string;
  freshnessPercentage:    number;
  estimatedSafeHours:     number;
  confidenceScore:        number;
  storageRecommendation:  string;
  visibleSpoilage:        boolean;
  allergens:              string[];
}

// ── Veg/Non-Veg inference from food name (fallback when AI is uncertain) ─────
const VEG_KEYWORDS = [
  // dairy
  "milk","milkshake","doodh","curd","dahi","yogurt","yoghurt","paneer","cheese",
  "butter","ghee","cream","khoya","mawa","lassi","chaas","buttermilk","rabri",
  "condensed milk","kheer","payasam","shrikhand","raita",
  // grains & pulses
  "rice","wheat","roti","chapati","naan","bread","dal","lentil","chana","rajma",
  "chole","puri","paratha","idli","dosa","upma","poha","biryani","pulao","khichdi",
  // vegetables & fruits
  "vegetable","veg","sabzi","salad","fruit","mixed","aloo","potato","tomato",
  "onion","garlic","spinach","palak","gobi","cauliflower","carrot","beans",
  "peas","mushroom","corn","sweet corn","brinjal","baingan",
  // sweets & snacks
  "halwa","ladoo","barfi","gulab jamun","jalebi","mithai","sweet","dessert",
  "cake","cookie","biscuit","sandwich","samosa","pakora","bhajia","popcorn",
  // misc veg
  "tofu","soya","soy","hummus","falafel","tahini",
];

const NON_VEG_KEYWORDS = [
  "chicken","mutton","lamb","goat","beef","pork","meat","fish","prawn","shrimp",
  "seafood","crab","lobster","squid","tuna","salmon","sardine","tilapia",
  "biryani chicken","chicken biryani","butter chicken","chicken curry",
  "keema","mince","sausage","bacon","ham","turkey","duck","quail",
  "non veg","nonveg","non-veg",
];

const EGG_KEYWORDS = ["egg","eggs","omelette","omelet","scrambled","boiled egg","fried egg","egg curry"];

/**
 * Infer isVeg from the food name when AI result is uncertain.
 * Returns: true (veg), false (non-veg), or null (unknown — use AI result).
 */
export function inferIsVeg(foodName: string): boolean | null {
  const lower = foodName.toLowerCase();

  // Check non-veg first (higher specificity)
  for (const kw of NON_VEG_KEYWORDS) {
    if (lower.includes(kw)) return false;
  }

  // Eggs — classified as non-veg per FSSAI Indian standard
  for (const kw of EGG_KEYWORDS) {
    if (lower.includes(kw)) return false;
  }

  // Check veg keywords
  for (const kw of VEG_KEYWORDS) {
    if (lower.includes(kw)) return true;
  }

  return null; // truly unknown — keep AI value
}

// ── Prompt ─────────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a professional food safety and nutrition expert AI following Indian FSSAI food classification standards.
Analyze the provided food image and return ONLY a valid JSON object — no markdown, no explanation, no code fences.

Return exactly this JSON structure:
{
  "foodName": "Short descriptive name of the food",
  "category": one of ["cooked","raw","packaged","dairy","bakery","fruits_vegetables","other"],
  "isVeg": boolean — STRICTLY follow these rules:
    - true  = vegetables, fruits, grains, pulses, dairy products (milk, curd, paneer, cheese, butter, ghee, cream, yogurt, lassi), bakery without eggs, sweets, honey, plant-based foods
    - false = meat (chicken, mutton, beef, pork, lamb), fish, seafood (prawns, crab, shrimp), eggs (when used as main ingredient)
    - CRITICAL: Dairy products like milk, curd/dahi, paneer, cheese, butter, ghee, cream, khoya, rabri, kheer, lassi, chaas ARE ALWAYS vegetarian (true). Never mark dairy as false.
    - Chicken biryani = false. Paneer biryani = true. Veg biryani = true. Fish curry = false. Dal makhani = true. Egg curry = false.
    - When in doubt and no meat/fish/egg is clearly visible, default to true (vegetarian),
  "description": "2-3 sentence description — include whether vegetarian or non-vegetarian explicitly",
  "estimatedQuantity": "Best estimate of quantity, e.g. '3-4 kg' or '20-25 pieces'",
  "freshnessPercentage": integer 0-100,
  "estimatedSafeHours": integer hours safe to consume (0 if spoiled),
  "confidenceScore": integer 0-100,
  "storageRecommendation": "One concise storage sentence",
  "visibleSpoilage": boolean,
  "allergens": array of strings e.g. ["gluten","dairy","nuts"] or []
}

Rules:
- Respond with ONLY the JSON. No other text.
- If not food: foodName="Unknown", freshnessPercentage=0, confidenceScore=0, isVeg=true.
- Dairy category foods must always have isVeg=true.`;

// ── Main analysis function ─────────────────────────────────────────────────────
export async function analyzeFoodImage(
  imageBase64: string,
  mimeType: string
): Promise<FoodAnalysisResult> {
  const ai = getClient();
  const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

  const imagePart: Part = {
    inlineData: {
      data:     imageBase64,
      mimeType: mimeType as "image/jpeg" | "image/png" | "image/webp",
    },
  };

  const result = await model.generateContent([SYSTEM_PROMPT, imagePart]);
  const text   = result.response.text().trim();

  // Strip any accidental markdown code fences Gemini may add
  const jsonStr = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/,          "")
    .trim();

  let parsed: FoodAnalysisResult;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error(`Gemini returned non-JSON response: ${text.slice(0, 200)}`);
  }

  // Clamp numeric fields to valid ranges
  parsed.freshnessPercentage = Math.max(0, Math.min(100, parsed.freshnessPercentage ?? 0));
  parsed.confidenceScore     = Math.max(0, Math.min(100, parsed.confidenceScore     ?? 0));
  parsed.estimatedSafeHours  = Math.max(0,               parsed.estimatedSafeHours  ?? 0);

  // Ensure isVeg is always a boolean (Gemini sometimes returns strings)
  if (typeof parsed.isVeg !== "boolean") {
    const v = String(parsed.isVeg).toLowerCase();
    parsed.isVeg = v === "true" || v === "yes" || v === "1";
  }

  // ── Override rule 1: dairy category ALWAYS veg ──────────────────────────────
  if (parsed.category === "dairy") {
    parsed.isVeg = true;
  }

  // ── Override rule 2: infer from food name if uncertain ──────────────────────
  // If Gemini returned non-veg for something whose name is clearly veg,
  // or returned veg for something clearly non-veg, correct it.
  const inferred = inferIsVeg(parsed.foodName ?? "");
  if (inferred !== null) {
    // Name-based inference wins — it's more reliable for common foods
    parsed.isVeg = inferred;
  }

  // Ensure required arrays are always arrays
  if (!Array.isArray(parsed.allergens)) parsed.allergens = [];

  return parsed;
}
