import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import SettingsForm from "./SettingsForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings — ZeroBite" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectDB();
  const user = await User.findById(session.user.id).lean();
  if (!user) redirect("/login");

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Account Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your profile and preferences
        </p>
      </div>
      <SettingsForm
        user={{
          name:             user.name             ?? "",
          email:            user.email            ?? "",
          role:             user.role             ?? "donor",
          image:            user.image            ?? null,
          phone:            user.phone            ?? "",
          organizationName: user.organizationName ?? "",
          address:          user.address          ?? "",
          city:             user.city             ?? "",
          vegPreference:    user.vegPreference,
        }}
      />
    </div>
  );
}
