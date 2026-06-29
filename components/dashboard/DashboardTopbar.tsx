"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Menu, X, Leaf, LayoutDashboard, PlusCircle, List,
  Search, CheckCircle, Users, BarChart2,
  LogOut, Settings, Truck, Trophy, Award, Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";
import NotificationBell from "@/components/dashboard/NotificationBell";

const navByRole: Record<string, { href: string; label: string; icon: React.ElementType }[]> = {
  donor: [
    { href: "/dashboard/donor",          label: "Overview",    icon: LayoutDashboard },
    { href: "/dashboard/donor/new",      label: "Post Food",   icon: PlusCircle },
    { href: "/dashboard/donor/listings", label: "My Listings", icon: List },
    { href: "/dashboard/search",         label: "Search",      icon: Search },
    { href: "/dashboard/events",         label: "Events",      icon: Calendar },
    { href: "/dashboard/impact",         label: "Impact",      icon: Leaf },
  ],
  ngo: [
    { href: "/dashboard/ngo",         label: "Overview",    icon: LayoutDashboard },
    { href: "/dashboard/ngo/browse",  label: "Browse Food", icon: Search },
    { href: "/dashboard/ngo/claimed", label: "My Claims",   icon: CheckCircle },
    { href: "/dashboard/search",      label: "Search",      icon: Search },
    { href: "/dashboard/impact",      label: "Impact",      icon: Leaf },
  ],
  volunteer: [
    { href: "/dashboard/volunteer",             label: "Overview",    icon: LayoutDashboard },
    { href: "/dashboard/volunteer/pickups",     label: "Pickups",     icon: Truck },
    { href: "/dashboard/volunteer/badges",      label: "Badges",      icon: Award },
    { href: "/dashboard/volunteer/leaderboard", label: "Leaderboard", icon: Trophy },
    { href: "/dashboard/search",                label: "Search",      icon: Search },
    { href: "/dashboard/impact",                label: "Impact",      icon: Leaf },
  ],
  admin: [
    { href: "/dashboard/admin",          label: "Overview",    icon: LayoutDashboard },
    { href: "/dashboard/admin/users",    label: "Users",       icon: Users },
    { href: "/dashboard/admin/listings", label: "All Listings",icon: List },
    { href: "/dashboard/admin/stats",    label: "Analytics",   icon: BarChart2 },
    { href: "/dashboard/events",         label: "Events",      icon: Calendar },
    { href: "/dashboard/impact",         label: "Impact",      icon: Leaf },
  ],
};

interface Props {
  role: string; userName: string; userId: string; pageTitle: string;
}

export default function DashboardTopbar({ role, userName, userId, pageTitle }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname  = usePathname();
  const navItems  = navByRole[role] ?? navByRole.donor;

  return (
    <>
      {/* ── Mobile header ─────────────────────────────────────────────── */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setMenuOpen(true)}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-green-600" />
            <span className="font-bold text-gray-900 text-sm">
              Zero<span className="text-green-600">Bite</span>
            </span>
          </Link>
        </div>

        <h1 className="text-sm font-semibold text-gray-700 absolute left-1/2 -translate-x-1/2">
          {pageTitle}
        </h1>

        <div className="flex items-center gap-1">
          <NotificationBell role={role} userId={userId} />
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold">
            {userName?.[0]?.toUpperCase() ?? "U"}
          </div>
        </div>
      </header>

      {/* ── Mobile drawer ─────────────────────────────────────────────── */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <nav className="relative w-72 bg-white h-full flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-gray-900">ZeroBite</span>
              </Link>
              <button onClick={() => setMenuOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Close menu">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
              {navItems.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || (href.split("/").length > 3 && pathname.startsWith(href));
                return (
                  <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                      active ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-gray-50"
                    )}>
                    <Icon className={cn("w-4 h-4", active ? "text-green-600" : "text-gray-400")} />
                    {label}
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-gray-100 p-3 space-y-1">
              <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">
                <Settings className="w-4 h-4 text-gray-400" />
                Settings
              </Link>
              <button onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer">
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
