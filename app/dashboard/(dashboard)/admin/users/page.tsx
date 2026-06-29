import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import AdminUsersTable from "./AdminUsersTable";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") redirect("/login");

  await connectDB();
  const users = await User.find().sort({ createdAt: -1 }).limit(100).lean();

  const serialised = users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone ?? null,
    isVerified: u.isVerified,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">All Users</h1>
        <p className="mt-1 text-sm text-gray-500">{users.length} registered user{users.length !== 1 ? "s" : ""}</p>
      </div>
      <AdminUsersTable users={serialised} currentUserId={session.user.id} />
    </div>
  );
}
