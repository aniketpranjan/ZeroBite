import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import PasswordReset from "@/models/PasswordReset";
import { createHash, randomBytes } from "crypto";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email });

    // Always return 200 — don't reveal if email exists (prevents enumeration)
    if (!user) {
      return NextResponse.json({ message: "If that email is registered, a reset link has been sent." });
    }

    // OAuth-only accounts can't reset password
    if (!user.password) {
      return NextResponse.json({ message: "If that email is registered, a reset link has been sent." });
    }

    // Delete any previous tokens for this email
    await PasswordReset.deleteMany({ email });

    // Generate a cryptographically secure token
    const rawToken = randomBytes(32).toString("hex");
    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    await PasswordReset.create({
      email,
      token: hashedToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`;

    // ── Send email ──────────────────────────────────────────────────────
    try {
      await sendPasswordResetEmail(user.email, user.name, rawToken, email);
    } catch (mailErr) {
      console.warn("[FORGOT_PASSWORD_MAIL_WARN]", mailErr);
    }

    if (process.env.NODE_ENV === "development") {
      console.log("[FORGOT_PASSWORD] Reset URL:", resetUrl);
      return NextResponse.json({
        message: "Reset link generated. Check the server console.",
        devResetUrl: resetUrl,
      });
    }

    return NextResponse.json({
      message: "If that email is registered, a reset link has been sent.",
    });
  } catch (err) {
    console.error("[FORGOT_PASSWORD]", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
