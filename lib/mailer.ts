import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST) {
    // Dev fallback: log to console instead of throwing
    console.warn("[MAILER] SMTP not configured — emails will only be logged in dev mode");
  }

  transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST   || "smtp.gmail.com",
    port:   parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER || "",
      pass: process.env.SMTP_PASS || "",
    },
  });

  return transporter;
}

const APP_URL  = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const FROM     = process.env.SMTP_FROM           ?? `"ZeroBite" <noreply@zerobite.app>`;

// ── Generic send ───────────────────────────────────────────────────────────────
async function sendMail(to: string, subject: string, html: string): Promise<void> {
  if (process.env.NODE_ENV === "development" && !process.env.SMTP_HOST) {
    console.log(`[MAILER:DEV] To: ${to}\nSubject: ${subject}\n---\n${html.replace(/<[^>]+>/g, "")}\n---`);
    return;
  }
  const t = getTransporter();
  await t.sendMail({ from: FROM, to, subject, html });
}

// ── Email Verification ─────────────────────────────────────────────────────────
export async function sendVerificationEmail(to: string, name: string, token: string) {
  const url  = `${APP_URL}/verify-email?token=${token}`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:28px;font-weight:800;color:#111">Zero<span style="color:#16a34a">Bite</span></span>
      </div>
      <h2 style="color:#111;font-size:20px;margin-bottom:8px">Verify your email, ${name} 👋</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6">
        Thanks for joining ZeroBite! Click the button below to verify your email address and activate your account.
      </p>
      <div style="text-align:center;margin:32px 0">
        <a href="${url}" style="background:#16a34a;color:#fff;font-weight:700;font-size:15px;padding:14px 32px;border-radius:12px;text-decoration:none;display:inline-block">
          Verify Email Address
        </a>
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center">
        This link expires in 24 hours. If you didn't create an account, ignore this email.
      </p>
    </div>`;
  await sendMail(to, "Verify your ZeroBite email", html);
}

// ── Password Reset ─────────────────────────────────────────────────────────────
export async function sendPasswordResetEmail(to: string, name: string, token: string, email: string) {
  const url  = `${APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:28px;font-weight:800;color:#111">Zero<span style="color:#16a34a">Bite</span></span>
      </div>
      <h2 style="color:#111;font-size:20px;margin-bottom:8px">Reset your password</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6">
        Hi ${name}, we received a request to reset the password for your ZeroBite account.
      </p>
      <div style="text-align:center;margin:32px 0">
        <a href="${url}" style="background:#16a34a;color:#fff;font-weight:700;font-size:15px;padding:14px 32px;border-radius:12px;text-decoration:none;display:inline-block">
          Reset Password
        </a>
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center">
        This link expires in 1 hour. If you didn't request a reset, ignore this email.
      </p>
    </div>`;
  await sendMail(to, "Reset your ZeroBite password", html);
}

// ── Post-event surplus reminder ────────────────────────────────────────────────
export async function sendEventSurplusReminder(to: string, name: string, eventTitle: string, listingUrl: string) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:28px;font-weight:800;color:#111">Zero<span style="color:#16a34a">Bite</span></span>
      </div>
      <h2 style="color:#111;font-size:20px;margin-bottom:8px">Do you have surplus food from "${eventTitle}"? 🍽️</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6">
        Hi ${name}, your event has just ended. If you have leftover food, please list it on ZeroBite so it can reach people who need it — instead of going to waste.
      </p>
      <div style="text-align:center;margin:32px 0">
        <a href="${listingUrl}" style="background:#16a34a;color:#fff;font-weight:700;font-size:15px;padding:14px 32px;border-radius:12px;text-decoration:none;display:inline-block">
          List Surplus Food Now
        </a>
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center">Takes less than 2 minutes.</p>
    </div>`;
  await sendMail(to, `Surplus food reminder — ${eventTitle}`, html);
}

// ── Pickup notification ────────────────────────────────────────────────────────
export async function sendPickupAssignedEmail(to: string, name: string, token: string, otp: string, listingTitle: string) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:28px;font-weight:800;color:#111">Zero<span style="color:#16a34a">Bite</span></span>
      </div>
      <h2 style="color:#111;font-size:20px;margin-bottom:8px">Pickup assigned: ${listingTitle}</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6">Hi ${name}, your pickup has been confirmed.</p>
      <div style="background:#fff;border:2px solid #16a34a;border-radius:12px;padding:20px 24px;margin:24px 0;text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0 0 4px">Pickup Token</p>
        <p style="color:#111;font-size:28px;font-weight:800;letter-spacing:4px;margin:0">${token}</p>
        <hr style="border-color:#e5e7eb;margin:16px 0">
        <p style="color:#6b7280;font-size:12px;margin:0 0 4px">🔐 OTP — show to <strong>donor</strong> to verify pickup</p>
        <p style="color:#16a34a;font-size:32px;font-weight:800;letter-spacing:6px;margin:0">${otp}</p>
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center">Show this OTP to the donor. They confirm you are the right volunteer.</p>
    </div>`;
  await sendMail(to, `Pickup confirmed — ${listingTitle}`, html);
}

// ── Delivery OTP for NGO ───────────────────────────────────────────────────────
export async function sendDeliveryOtpEmail(
  to: string, name: string,
  deliveryOtp: string, listingTitle: string, volunteerName: string
) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:16px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:28px;font-weight:800;color:#111">Zero<span style="color:#16a34a">Bite</span></span>
      </div>
      <h2 style="color:#111;font-size:20px;margin-bottom:8px">Food is on the way! — ${listingTitle}</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6">
        Hi ${name}, <strong>${volunteerName}</strong> has picked up your claimed food and is on the way to deliver it.
      </p>
      <div style="background:#fff;border:2px solid #f97316;border-radius:12px;padding:20px 24px;margin:24px 0;text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0 0 4px">🔐 Delivery OTP — give this to the volunteer when they arrive</p>
        <p style="color:#ea580c;font-size:36px;font-weight:800;letter-spacing:8px;margin:8px 0">${deliveryOtp}</p>
        <p style="color:#9ca3af;font-size:11px;margin:0">The volunteer will enter this to confirm delivery is complete.</p>
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center">
        Only share this OTP after you have physically received the food.
        This confirms delivery on the platform.
      </p>
    </div>`;
  await sendMail(to, `Delivery OTP for "${listingTitle}"`, html);
}
