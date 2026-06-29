/**
 * Environmental impact calculations.
 * Based on published food waste research averages.
 *
 * Sources:
 * - FAO: "Food Wastage Footprint" — 1 kg food waste ≈ 2.5 kg CO₂e
 * - Water footprint: ~1000 L water per kg food on average
 * - 1 meal ≈ 0.4 kg food
 * - 1 tonne CO₂ sequestered by ~50 trees per year
 */

export interface ImpactStats {
  mealsSaved:      number;
  kgFoodSaved:     number;
  co2SavedKg:      number;
  waterSavedLitres:number;
  treesEquivalent: number;
  wasteReducedKg:  number;
}

/** kg of food per meal */
const KG_PER_MEAL = 0.4;
/** kg CO₂e per kg food saved */
const CO2_PER_KG  = 2.5;
/** litres water per kg food */
const WATER_PER_KG = 1000;
/** kg CO₂ sequestered per tree per year */
const CO2_PER_TREE_YEAR = 20;

export function calculateImpact(
  completedListings: number,
  mealsPerListing = 15
): ImpactStats {
  const mealsSaved      = completedListings * mealsPerListing;
  const kgFoodSaved     = mealsSaved * KG_PER_MEAL;
  const co2SavedKg      = kgFoodSaved * CO2_PER_KG;
  const waterSavedLitres= kgFoodSaved * WATER_PER_KG;
  const treesEquivalent = Math.round(co2SavedKg / CO2_PER_TREE_YEAR);
  const wasteReducedKg  = kgFoodSaved;

  return {
    mealsSaved,
    kgFoodSaved:      Math.round(kgFoodSaved),
    co2SavedKg:       Math.round(co2SavedKg * 10) / 10,
    waterSavedLitres: Math.round(waterSavedLitres),
    treesEquivalent,
    wasteReducedKg:   Math.round(wasteReducedKg),
  };
}

export function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
