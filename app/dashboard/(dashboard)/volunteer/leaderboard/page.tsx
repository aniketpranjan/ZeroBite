import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getLeaderboard } from "@/lib/rewards";
import Reward from "@/models/Reward";
import { Trophy, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Leaderboard — ZeroBite" };

const levelColors = ["","bg-gray-100","bg-green-100","bg-blue-100","bg-purple-100","bg-amber-100","bg-orange-100","bg-red-100","bg-pink-100","bg-indigo-100","bg-yellow-100"];
const medalColors = ["text-yellow-500","text-gray-400","text-amber-600"];

export default async function LeaderboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectDB();
  const [board, myReward] = await Promise.all([
    getLeaderboard(20),
    Reward.findOne({ userId: session.user.id }).lean(),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const myRank = (board as any[]).findIndex((r: any) => {
    const uid = r.userId?._id?.toString() ?? r.userId?.toString() ?? "";
    return uid === session.user.id;
  }) + 1;

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Leaderboard</h1>
        <p className="mt-1 text-sm text-gray-500">Top contributors making the most impact</p>
      </div>

      {/* Your rank */}
      {myReward && (
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-5 text-white flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-violet-200 font-medium">Your Ranking</p>
            <p className="text-xl font-extrabold">#{myRank > 0 ? myRank : "Unranked"}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-violet-200">Points</p>
            <p className="text-xl font-extrabold">{myReward.points}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-violet-200">Level</p>
            <p className="text-xl font-extrabold">{myReward.level}</p>
          </div>
        </div>
      )}

      {/* Board */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {board.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-12">No rankings yet — be the first!</p>
          ) : (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            board.map((r: any, i: number) => {
              const user   = r.userId as { name?: string; image?: string; role?: string };
              const isMe   = r.userId?._id?.toString() === session.user.id;
              const medal  = i < 3 ? medalColors[i] : null;
              return (
                <div key={r._id?.toString() ?? i}
                  className={cn("flex items-center gap-4 px-5 py-3.5 transition-colors",
                    isMe ? "bg-violet-50" : "hover:bg-gray-50")}>
                  {/* Rank */}
                  <div className="w-8 text-center flex-shrink-0">
                    {medal
                      ? <Trophy className={cn("w-5 h-5 mx-auto", medal)} />
                      : <span className="text-sm font-bold text-gray-400">#{i + 1}</span>
                    }
                  </div>

                  {/* Avatar */}
                  <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0", levelColors[Math.min(r.level, 10)] ?? "bg-gray-100")}>
                    {user?.name?.[0]?.toUpperCase() ?? "U"}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-semibold truncate", isMe ? "text-violet-900" : "text-gray-900")}>
                      {user?.name ?? "Anonymous"} {isMe && <span className="text-xs text-violet-500">(you)</span>}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">{user?.role ?? "user"} · Level {r.level}</p>
                  </div>

                  {/* XP badge */}
                  <div className="flex items-center gap-1 text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
                    <Zap className="w-3 h-3" />{r.xp} XP
                  </div>

                  {/* Points */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">{r.points}</p>
                    <p className="text-xs text-gray-400">pts</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
