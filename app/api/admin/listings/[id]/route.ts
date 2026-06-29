import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Listing from "@/models/Listing";

// DELETE /api/admin/listings/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    await connectDB();

    const deleted = await Listing.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Listing deleted" });
  } catch (err) {
    console.error("[ADMIN_DELETE_LISTING]", err);
    return NextResponse.json({ error: "Failed to delete listing" }, { status: 500 });
  }
}
