"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Eye, EyeOff, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Must include an uppercase letter")
      .regex(/[0-9]/, "Must include a number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

const passwordChecks = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter",  test: (v: string) => /[A-Z]/.test(v) },
  { label: "One number",            test: (v: string) => /[0-9]/.test(v) },
];

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";

  const [showPwd, setShowPwd]     = useState(false);
  const [showConf, setShowConf]   = useState(false);
  const [done, setDone]           = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const passwordValue = watch("password") ?? "";

  if (!token || !email) {
    return (
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h1 className="text-xl font-extrabold text-gray-900">Invalid reset link</h1>
        <p className="text-sm text-gray-500">
          This link is missing required parameters. Please request a new one.
        </p>
        <Link href="/forgot-password"
          className="inline-flex items-center justify-center gap-2 w-full h-11 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
          Request new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-6 text-center">
        <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Password reset!</h1>
          <p className="mt-2 text-sm text-gray-500">
            Your password has been updated. You can now sign in with your new password.
          </p>
        </div>
        <Button size="lg" className="w-full" onClick={() => router.push("/login")}>
          Go to Sign In
        </Button>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    setServerError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email, password: data.password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setServerError(json.error ?? "Something went wrong. Please try again.");
    } else {
      setDone(true);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
        <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
          <Lock className="w-6 h-6 text-green-600" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900">Set new password</h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Choose a strong password for your account.
        </p>
      </div>

      {serverError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div>
            <p>{serverError}</p>
            {serverError.includes("expired") && (
              <Link href="/forgot-password" className="mt-1 inline-block text-xs font-medium underline">
                Request a new reset link →
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField label="New Password" error={errors.password?.message} htmlFor="pwd" required>
          <div className="relative">
            <Input id="pwd" type={showPwd ? "text" : "password"}
              placeholder="Create a strong password" className="pr-11"
              error={errors.password?.message} autoComplete="new-password"
              {...register("password")} />
            <button type="button" onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Toggle password visibility">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {passwordValue && (
            <div className="mt-2 space-y-1">
              {passwordChecks.map(({ label, test }) => {
                const ok = test(passwordValue);
                return (
                  <div key={label} className={cn("flex items-center gap-1.5 text-xs", ok ? "text-green-600" : "text-gray-400")}>
                    <div className={cn("w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0",
                      ok ? "bg-green-500 border-green-500" : "border-gray-300")}>
                      {ok && <CheckCircle2 className="w-2 h-2 text-white" strokeWidth={3} />}
                    </div>
                    {label}
                  </div>
                );
              })}
            </div>
          )}
        </FormField>

        <FormField label="Confirm Password" error={errors.confirmPassword?.message} htmlFor="conf" required>
          <div className="relative">
            <Input id="conf" type={showConf ? "text" : "password"}
              placeholder="Repeat your password" className="pr-11"
              error={errors.confirmPassword?.message} autoComplete="new-password"
              {...register("confirmPassword")} />
            <button type="button" onClick={() => setShowConf(!showConf)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Toggle password visibility">
              {showConf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </FormField>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Reset Password
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="space-y-4 animate-pulse">
        <div className="h-12 w-12 bg-gray-200 rounded-2xl" />
        <div className="h-8 bg-gray-200 rounded-lg w-48" />
        <div className="h-11 bg-gray-200 rounded-xl" />
        <div className="h-11 bg-gray-200 rounded-xl" />
        <div className="h-11 bg-green-200 rounded-xl" />
      </div>
    }>
      <ResetForm />
    </Suspense>
  );
}
