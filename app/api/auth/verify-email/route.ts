import { NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendVerificationEmail } from "@/lib/mailer";
import { z } from "zod";

// GET /api/auth/verify-email?token=xxx  — verify the token
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) return NextResponse.json({ error: "Token missing" }, { status: 400 });

  await connectDB();
  const hashed = createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    emailVerifyToken:   hashed,
    emailVerifyExpires: { $gt: new Date() },
  }).select("+emailVerifyToken +emailVerifyExpires");

  if (!user) return NextResponse.json({ error: "Invalid or expired link" }, { status: 400 });

  user.emailVerified        = true;
  user.emailVerifyToken     = undefined;
  user.emailVerifyExpires   = undefined;
  await user.save();

  return NextResponse.json({ message: "Email verified successfully" });
}

// POST /api/auth/verify-email  — resend verification email
export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select("+emailVerifyToken +emailVerifyExpires");

    if (!user) return NextResponse.json({ message: "If that email exists, a link was sent." });
    if (user.emailVerified) return NextResponse.json({ message: "Email already verified." });

    const rawToken = randomBytes(32).toString("hex");
    const hashed   = createHash("sha256").update(rawToken).digest("hex");

    user.emailVerifyToken   = hashed;
    user.emailVerifyExpires = new Date(Date.now() + 24 * 3600_000);
    await user.save();

    await sendVerificationEmail(user.email, user.name, rawToken);
    return NextResponse.json({ message: "Verification email sent." });
  } catch (err) {
    console.error("[VERIFY_EMAIL]", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
