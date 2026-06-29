import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/dashboard/DashboardNav";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import DashboardMain from "@/components/dashboard/DashboardMain";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard — ZeroBite",
  description: "Manage your food donations and NGO pickups on ZeroBite.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id = "", name = "", email = "", role = "donor" } = session.user;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar — desktop only */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <DashboardNav
          role={role}
          userName={name ?? ""}
          userEmail={email ?? ""}
          userId={id}
        />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <DashboardTopbar
          role={role}
          userName={name ?? ""}
          userId={id}
          pageTitle="Dashboard"
        />

        {/* Page content — animated page transitions */}
        <DashboardMain>
          {children}
        </DashboardMain>
      </div>
    </div>
  );
}
