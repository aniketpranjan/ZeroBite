/**
 * Client-safe veg/non-veg inference from food name.
 * No server imports — safe to use in "use client" components.
 *
 * Follows Indian FSSAI food classification:
 * - Dairy (milk, curd, paneer, etc.) = Vegetarian
 * - Eggs = Non-Vegetarian
 * - Meat / fish / seafood = Non-Vegetarian
 */

const VEG_KEYWORDS = [
  // dairy
  "milk","milkshake","doodh","curd","dahi","yogurt","yoghurt","paneer","cheese",
  "butter","ghee","cream","khoya","mawa","lassi","chaas","buttermilk","rabri",
  "condensed milk","kheer","payasam","shrikhand","raita",
  // grains & pulses
  "rice","wheat","roti","chapati","naan","bread","dal","lentil","chana","rajma",
  "chole","puri","paratha","idli","dosa","upma","poha","pulao","khichdi",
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

const EGG_KEYWORDS = [
  "egg","eggs","omelette","omelet","scrambled","boiled egg","fried egg","egg curry",
];

/**
 * Infer isVeg from food name.
 * Returns: true (veg), false (non-veg), null (unknown — use AI result).
 */
export function inferIsVeg(foodName: string): boolean | null {
  const lower = foodName.toLowerCase();

  for (const kw of NON_VEG_KEYWORDS) {
    if (lower.includes(kw)) return false;
  }
  for (const kw of EGG_KEYWORDS) {
    if (lower.includes(kw)) return false;
  }
  for (const kw of VEG_KEYWORDS) {
    if (lower.includes(kw)) return true;
  }

  return null;
}

/**
 * Apply all correction rules (category + name inference).
 * Use this in client components after receiving AI result.
 */
export function correctIsVeg(
  aiIsVeg: boolean | undefined,
  category: string,
  foodName: string
): boolean {
  // Dairy category is always veg
  if (category === "dairy") return true;

  // Name-based inference wins over AI when there's a clear match
  const inferred = inferIsVeg(foodName);
  if (inferred !== null) return inferred;

  // Fall back to AI result, defaulting to true if undefined
  return aiIsVeg ?? true;
}
