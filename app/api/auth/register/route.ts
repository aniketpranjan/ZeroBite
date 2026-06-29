import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { registerSchema } from "@/lib/validations/auth";
import { sendVerificationEmail } from "@/lib/mailer";
import { awardPoints } from "@/lib/rewards";

export async function POST(req: Request) {
  try {
    const body   = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, password, role, organizationName, phone } = parsed.data;

    await connectDB();

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await hash(password, 12);

    // Generate email verification token
    const rawToken    = randomBytes(32).toString("hex");
    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    const user = await User.create({
      name:             name.trim(),
      email:            email.toLowerCase().trim(),
      password:         hashedPassword,
      role,
      organizationName: organizationName?.trim() || undefined,
      phone:            phone?.trim()            || undefined,
      emailVerified:    false,
      emailVerifyToken:   hashedToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 3600_000),
    });

    // Initialise rewards record
    try { await awardPoints(user._id.toString(), "donation", {}); } catch { /* non-fatal */ }
    // (this creates the record with 0 stats — remove the donation increment)

    // Send verification email (non-fatal if mail fails)
    try {
      await sendVerificationEmail(user.email, user.name, rawToken);
    } catch (mailErr) {
      console.warn("[REGISTER_MAIL_WARN]", mailErr);
    }

    return NextResponse.json(
      {
        message: "Account created. Please check your email to verify your account.",
        user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
        // Surface token in dev for easy testing
        ...(process.env.NODE_ENV === "development" && { devVerifyToken: rawToken }),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[REGISTER_ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
