import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * /dashboard — server-side role redirect.
 * The middleware handles this for most cases, but this page
 * acts as a safety net if the middleware redirect doesn't fire.
 */
export default async function DashboardRootPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const role = session.user.role;

  if (role === "ngo")       redirect("/dashboard/ngo");
  if (role === "admin")     redirect("/dashboard/admin");
  if (role === "volunteer") redirect("/dashboard/volunteer");
  redirect("/dashboard/donor");
}
