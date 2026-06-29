import { connectDB } from "@/lib/db";
import Reward, { xpToLevel, pointsForAction, type BadgeName } from "@/models/Reward";
import type { Types } from "mongoose";

const BADGE_CONDITIONS: Array<{
  badge: BadgeName;
  check: (r: { totalDonations: number; totalPickups: number; totalMealsSaved: number; xp: number }) => boolean;
}> = [
  { badge: "first_donation",     check: r => r.totalDonations >= 1 },
  { badge: "first_pickup",       check: r => r.totalPickups >= 1 },
  { badge: "ten_donations",      check: r => r.totalDonations >= 10 },
  { badge: "hundred_meals",      check: r => r.totalMealsSaved >= 100 },
  { badge: "zero_waste_hero",    check: r => r.totalMealsSaved >= 500 },
  { badge: "super_volunteer",    check: r => r.totalPickups >= 25 },
  { badge: "community_champion", check: r => r.xp >= 2000 },
];

export async function awardPoints(
  userId: string | Types.ObjectId,
  action: "donation" | "pickup" | "delivery" | "streak",
  extras: { meals?: number; co2?: number; water?: number } = {}
) {
  await connectDB();

  const pts = pointsForAction(action);
  const xpGain = Math.floor(pts * 1.5);

  const reward = await Reward.findOneAndUpdate(
    { userId },
    {
      $inc: {
        points:           pts,
        xp:               xpGain,
        totalDonations:   action === "donation" ? 1 : 0,
        totalPickups:     action === "pickup"   ? 1 : 0,
        totalMealsSaved:  extras.meals  ?? 0,
        co2SavedKg:       extras.co2    ?? 0,
        waterSavedLitres: extras.water  ?? 0,
      },
      $set: { lastActiveAt: new Date() },
    },
    { upsert: true, new: true }
  );

  // Recalculate level
  const newLevel = xpToLevel(reward.xp);
  if (newLevel !== reward.level) {
    reward.level = newLevel;
  }

  // Check new badges
  const earned = BADGE_CONDITIONS
    .filter(({ badge, check }) => !reward.badges.includes(badge) && check(reward))
    .map(({ badge }) => badge);

  if (earned.length > 0) {
    reward.badges.push(...earned);
  }

  if (newLevel !== reward.level || earned.length > 0) {
    await reward.save();
  }

  return { points: pts, xpGain, newLevel, newBadges: earned };
}

export async function getLeaderboard(limit = 10) {
  await connectDB();
  return Reward.find()
    .sort({ points: -1 })
    .limit(limit)
    .populate("userId", "name image role organizationName")
    .lean();
}
