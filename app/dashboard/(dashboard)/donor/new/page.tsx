import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PostListingForm from "./PostListingForm";

export default async function NewListingPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "donor") redirect("/login");
  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Post Surplus Food</h1>
        <p className="mt-1 text-sm text-gray-500">
          Fill in the details below — NGOs will be notified immediately
        </p>
      </div>
      <PostListingForm />
    </div>
  );
}
