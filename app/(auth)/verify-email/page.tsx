"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, Leaf, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

function VerifyContent() {
  const params = useSearchParams();
  const router = useRouter();
  const token  = params.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error" | "idle">(
    token ? "loading" : "idle"
  );
  const [message, setMessage] = useState("");
  const [resendEmail, setResendEmail] = useState("");
  const [resending,   setResending]   = useState(false);
  const [resendDone,  setResendDone]  = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(r => r.json())
      .then(json => {
        if (json.message) { setStatus("success"); setMessage(json.message); }
        else               { setStatus("error");   setMessage(json.error ?? "Verification failed."); }
      })
      .catch(() => { setStatus("error"); setMessage("Network error. Please try again."); });
  }, [token]);

  const handleResend = async () => {
    if (!resendEmail) return;
    setResending(true);
    const res  = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: resendEmail }),
    });
    const json = await res.json();
    setResending(false);
    setResendDone(true);
    setMessage(json.message ?? "Email sent.");
  };

  return (
    <div className="space-y-6">
      {/* Loading */}
      {status === "loading" && (
        <div className="text-center space-y-4">
          <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto">
            <Loader2 className="w-7 h-7 text-violet-600 animate-spin" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">Verifying your email…</h1>
          <p className="text-sm text-gray-500">Just a moment</p>
        </div>
      )}

      {/* Success */}
      {status === "success" && (
        <div className="text-center space-y-5">
          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Email verified!</h1>
            <p className="mt-2 text-sm text-gray-500">{message}</p>
          </div>
          <Button size="lg" className="w-full" onClick={() => router.push("/login")}>
            Sign In to ZeroBite
          </Button>
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div className="text-center space-y-5">
          <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto">
            <XCircle className="w-7 h-7 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Verification failed</h1>
            <p className="mt-2 text-sm text-gray-500">{message}</p>
          </div>
          <div className="bg-gray-50 rounded-2xl p-5 space-y-3 text-left">
            <p className="text-sm font-semibold text-gray-700">Resend verification email</p>
            <input
              type="email"
              placeholder="Enter your email address"
              value={resendEmail}
              onChange={e => setResendEmail(e.target.value)}
              className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <Button className="w-full" onClick={handleResend} isLoading={resending} disabled={resendDone}>
              {resendDone ? "Email sent!" : "Resend Link"}
            </Button>
          </div>
        </div>
      )}

      {/* No token — just show resend form */}
      {status === "idle" && (
        <div className="space-y-5">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mb-2">
            <Mail className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Verify your email</h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Enter your email to receive a new verification link.
            </p>
          </div>
          {resendDone
            ? <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-xl px-4 py-3">{message}</p>
            : (
              <div className="space-y-3">
                <input type="email" placeholder="you@example.com" value={resendEmail}
                  onChange={e => setResendEmail(e.target.value)}
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <Button className="w-full" size="lg" onClick={handleResend} isLoading={resending}>
                  Send Verification Link
                </Button>
              </div>
            )
          }
          <Link href="/login" className="block text-center text-sm text-green-600 font-medium hover:underline">
            Back to Sign In
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 text-green-600 animate-spin" />
      </div>
    }>
      <VerifyContent />
    </Suspense>
  );
}
