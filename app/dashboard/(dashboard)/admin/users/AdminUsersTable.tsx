"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertCircle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  isVerified: boolean;
  createdAt: string;
};

const roleColors: Record<string, string> = {
  donor: "bg-blue-100 text-blue-700",
  ngo:   "bg-orange-100 text-orange-700",
  admin: "bg-purple-100 text-purple-700",
};

export default function AdminUsersTable({ users: initial, currentUserId }: { users: User[]; currentUserId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [users, setUsers] = useState(initial);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const patchUser = async (id: string, data: Record<string, unknown>) => {
    setActionId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === id ? { ...u, ...json.user, id: u.id } : u))
        );
        startTransition(() => router.refresh());
      } else {
        setError(json.error ?? "Failed to update user");
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}"? All their data will be lost.`)) return;
    setActionId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        startTransition(() => router.refresh());
      } else {
        setError(json.error ?? "Failed to delete user");
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["User", "Email", "Role", "Verified", "Phone", "Joined", ""].map((h, i) => (
                  <th key={i} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                const isActing = actionId === u.id;
                return (
                  <tr key={u.id} className={cn("hover:bg-gray-50 transition-colors", isActing && "opacity-50")}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.name?.[0]?.toUpperCase() ?? "U"}
                        </div>
                        <span className="font-medium text-gray-800 truncate max-w-[140px]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 max-w-[180px] truncate">{u.email}</td>
                    <td className="px-5 py-3.5">
                      {isSelf ? (
                        <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize", roleColors[u.role] ?? "bg-gray-100 text-gray-600")}>
                          {u.role}
                        </span>
                      ) : (
                        <div className="relative inline-block">
                          <select
                            value={u.role}
                            disabled={!!actionId || isPending}
                            onChange={(e) => patchUser(u.id, { role: e.target.value })}
                            className={cn(
                              "appearance-none pl-2.5 pr-7 py-1 rounded-full text-xs font-semibold cursor-pointer border-0 focus:outline-none focus:ring-2 focus:ring-green-500",
                              roleColors[u.role] ?? "bg-gray-100 text-gray-600"
                            )}
                          >
                            <option value="donor">donor</option>
                            <option value="ngo">ngo</option>
                            <option value="admin">admin</option>
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => patchUser(u.id, { isVerified: !u.isVerified })}
                        disabled={!!actionId || isPending}
                        className={cn(
                          "text-xs font-semibold px-2.5 py-0.5 rounded-full transition-colors",
                          u.isVerified
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        )}
                        title={u.isVerified ? "Click to unverify" : "Click to verify"}
                      >
                        {u.isVerified ? "✓ Verified" : "Unverified"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400">{u.phone ?? "—"}</td>
                    <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      {!isSelf && (
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          disabled={!!actionId || isPending}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                          aria-label={`Delete user ${u.name}`}
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
