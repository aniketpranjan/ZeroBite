"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, PlusCircle, List, Search, CheckCircle,
  Users, BarChart2, Settings, LogOut, Leaf, ChevronRight,
  Truck, Trophy, Award, Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";
import NotificationBell from "@/components/dashboard/NotificationBell";

type NavItem = { href: string; label: string; icon: React.ElementType };

const donorNav: NavItem[] = [
  { href: "/dashboard/donor",          label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard/donor/new",      label: "Post Food",   icon: PlusCircle },
  { href: "/dashboard/donor/listings", label: "My Listings", icon: List },
  { href: "/dashboard/search",         label: "Search",      icon: Search },
  { href: "/dashboard/events",         label: "Events",      icon: Calendar },
  { href: "/dashboard/impact",         label: "Impact",      icon: Leaf },
];

const ngoNav: NavItem[] = [
  { href: "/dashboard/ngo",         label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard/ngo/browse",  label: "Browse Food", icon: Search },
  { href: "/dashboard/ngo/claimed", label: "My Claims",   icon: CheckCircle },
  { href: "/dashboard/search",      label: "Search",      icon: Search },
  { href: "/dashboard/impact",      label: "Impact",      icon: Leaf },
];

const volunteerNav: NavItem[] = [
  { href: "/dashboard/volunteer",             label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard/volunteer/pickups",     label: "Pickups",     icon: Truck },
  { href: "/dashboard/volunteer/badges",      label: "Badges",      icon: Award },
  { href: "/dashboard/volunteer/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/search",                label: "Search",      icon: Search },
  { href: "/dashboard/impact",                label: "Impact",      icon: Leaf },
];

const adminNav: NavItem[] = [
  { href: "/dashboard/admin",          label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard/admin/users",    label: "Users",       icon: Users },
  { href: "/dashboard/admin/listings", label: "All Listings",icon: List },
  { href: "/dashboard/admin/stats",    label: "Analytics",   icon: BarChart2 },
  { href: "/dashboard/events",         label: "Events",      icon: Calendar },
  { href: "/dashboard/impact",         label: "Impact",      icon: Leaf },
];

interface DashboardNavProps {
  role: string; userName: string; userEmail: string; userId: string;
}

export default function DashboardNav({ role, userName, userEmail, userId }: DashboardNavProps) {
  const pathname = usePathname();

  const navItems =
    role === "ngo"        ? ngoNav
    : role === "admin"    ? adminNav
    : role === "volunteer"? volunteerNav
    : donorNav;

  const roleLabel =
    role === "ngo"        ? "NGO Partner"
    : role === "admin"    ? "Administrator"
    : role === "volunteer"? "Volunteer"
    : "Food Donor";

  const roleColor =
    role === "ngo"        ? "bg-orange-100 text-orange-700"
    : role === "admin"    ? "bg-purple-100 text-purple-700"
    : role === "volunteer"? "bg-blue-100 text-blue-700"
    : "bg-green-100 text-green-700";

  return (
    <aside className="flex flex-col h-full w-64 bg-white border-r border-gray-100">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-100">
        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Leaf className="w-4 h-4 text-white" />
        </div>
        <span className="text-lg font-bold text-gray-900">
          Zero<span className="text-green-600">Bite</span>
        </span>
      </div>

      {/* Role badge */}
      <div className="px-4 py-3 border-b border-gray-100">
        <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", roleColor)}>
          {roleLabel}
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/dashboard/donor" && href !== "/dashboard/ngo" &&
             href !== "/dashboard/admin" && href !== "/dashboard/volunteer" &&
             pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}>
              <Icon className={cn("w-4 h-4 flex-shrink-0", active ? "text-green-600" : "text-gray-400 group-hover:text-gray-600")} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-green-400" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-gray-100 p-3 space-y-1">
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-sm font-medium text-gray-600">Notifications</span>
          <NotificationBell role={role} userId={userId} />
        </div>
        <Link href="/dashboard/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all group">
          <Settings className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
          Settings
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all cursor-pointer">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
        <div className="flex items-center gap-3 px-3 py-3 mt-1 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {userName?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{userName}</p>
            <p className="text-xs text-gray-400 truncate">{userEmail}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
