import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Reward from "@/models/Reward";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Badges — ZeroBite" };

const ALL_BADGES = [
  { id: "first_donation",     emoji: "🌱", name: "First Donation",      desc: "List your first food item" },
  { id: "first_pickup",       emoji: "🚀", name: "First Pickup",        desc: "Complete your first delivery" },
  { id: "ten_donations",      emoji: "⭐", name: "Ten Donations",       desc: "List 10 food items" },
  { id: "hundred_meals",      emoji: "🍽️", name: "100 Meals Saved",    desc: "Help save 100 meals" },
  { id: "zero_waste_hero",    emoji: "🌍", name: "Zero Waste Hero",     desc: "Help save 500 meals" },
  { id: "early_bird",         emoji: "🐦", name: "Early Bird",          desc: "Register in the first month" },
  { id: "super_volunteer",    emoji: "💪", name: "Super Volunteer",     desc: "Complete 25 pickups" },
  { id: "community_champion", emoji: "🏆", name: "Community Champion", desc: "Earn 2000 XP" },
];

export default async function BadgesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectDB();
  const reward = await Reward.findOne({ userId: session.user.id }).lean();
  const earned = new Set(reward?.badges ?? []);

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Badges</h1>
        <p className="mt-1 text-sm text-gray-500">
          {earned.size} / {ALL_BADGES.length} earned
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {ALL_BADGES.map(b => {
          const isEarned = earned.has(b.id as import("@/models/Reward").BadgeName);
          return (
            <div key={b.id} className={cn(
              "rounded-2xl border p-5 text-center space-y-2 transition-all",
              isEarned
                ? "bg-gradient-to-b from-amber-50 to-yellow-50 border-amber-200 shadow-sm"
                : "bg-gray-50 border-gray-100 opacity-50 grayscale"
            )}>
              <span className="text-4xl">{b.emoji}</span>
              <p className={cn("text-xs font-bold", isEarned ? "text-amber-800" : "text-gray-500")}>
                {b.name}
              </p>
              <p className="text-xs text-gray-400 leading-snug">{b.desc}</p>
              {isEarned && (
                <span className="inline-block text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  Earned ✓
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
