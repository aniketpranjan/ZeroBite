import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { compare, hash } from "bcryptjs";
import { z } from "zod";

const updateSchema = z.object({
  name:             z.string().min(2).max(60).optional(),
  phone:            z.string().optional().refine(
    (val) => !val || /^[+]?[\d\s\-()]{7,15}$/.test(val),
    "Enter a valid phone number"
  ),
  organizationName: z.string().max(100).optional(),
  address:          z.string().max(300).optional(),
  city:             z.string().max(60).optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// PATCH /api/settings — update profile info
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const updates: Record<string, string> = {};
    if (parsed.data.name)             updates.name             = parsed.data.name.trim();
    if (parsed.data.phone !== undefined)            updates.phone            = parsed.data.phone?.trim() ?? "";
    if (parsed.data.organizationName !== undefined) updates.organizationName = parsed.data.organizationName?.trim() ?? "";
    if (parsed.data.address !== undefined)          updates.address          = parsed.data.address?.trim() ?? "";
    if (parsed.data.city !== undefined)             updates.city             = parsed.data.city?.trim().toLowerCase() ?? "";

    const user = await User.findByIdAndUpdate(
      session.user.id,
      { $set: updates },
      { new: true }
    );

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({
      message: "Profile updated",
      user: { name: user.name, email: user.email, phone: user.phone, organizationName: user.organizationName },
    });
  } catch (err) {
    console.error("[SETTINGS_PATCH]", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

// POST /api/settings — change password
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = passwordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(session.user.id).select("+password");
    if (!user || !user.password) {
      return NextResponse.json(
        { error: "Cannot change password for OAuth accounts" },
        { status: 400 }
      );
    }

    const isValid = await compare(parsed.data.currentPassword, user.password);
    if (!isValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    const hashed = await hash(parsed.data.newPassword, 12);
    await User.findByIdAndUpdate(session.user.id, { password: hashed });

    return NextResponse.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("[SETTINGS_POST]", err);
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}
