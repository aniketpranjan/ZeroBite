import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type BadgeName =
  | "first_donation"
  | "first_pickup"
  | "ten_donations"
  | "hundred_meals"
  | "zero_waste_hero"
  | "early_bird"
  | "super_volunteer"
  | "community_champion";

export interface IReward extends Document {
  _id:        Types.ObjectId;
  userId:     Types.ObjectId;
  points:     number;
  xp:         number;
  level:      number;           // 1–10
  badges:     BadgeName[];
  totalDonations:  number;
  totalPickups:    number;
  totalMealsSaved: number;
  co2SavedKg:      number;
  waterSavedLitres:number;
  streak:          number;      // consecutive days active
  lastActiveAt:    Date;
  createdAt:  Date;
  updatedAt:  Date;
}

const RewardSchema = new Schema<IReward>(
  {
    userId:     { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    points:     { type: Number, default: 0 },
    xp:         { type: Number, default: 0 },
    level:      { type: Number, default: 1 },
    badges:     [{ type: String }],
    totalDonations:   { type: Number, default: 0 },
    totalPickups:     { type: Number, default: 0 },
    totalMealsSaved:  { type: Number, default: 0 },
    co2SavedKg:       { type: Number, default: 0 },
    waterSavedLitres: { type: Number, default: 0 },
    streak:           { type: Number, default: 0 },
    lastActiveAt:     { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export function xpToLevel(xp: number): number {
  // Each level requires progressively more XP: L1=0, L2=100, L3=300, L4=600...
  const thresholds = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]) return i + 1;
  }
  return 1;
}

export function pointsForAction(action: "donation" | "pickup" | "delivery" | "streak"): number {
  const map = { donation: 50, pickup: 30, delivery: 20, streak: 10 };
  return map[action] ?? 0;
}

const Reward: Model<IReward> =
  mongoose.models.Reward || mongoose.model<IReward>("Reward", RewardSchema);

export default Reward;
