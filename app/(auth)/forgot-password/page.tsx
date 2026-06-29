"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      setServerError(json.error ?? "Something went wrong. Please try again.");
    } else {
      setSent(true);
      if (json.devResetUrl) setDevUrl(json.devResetUrl);
    }
  };

  if (sent) {
    return (
      <div className="space-y-6">
        <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">Check your email</h1>
          <p className="mt-2 text-sm text-gray-500 leading-relaxed">
            We&apos;ve sent a password reset link to{" "}
            <strong className="text-gray-800">{getValues("email")}</strong>.
            It expires in 1 hour.
          </p>
        </div>

        {/* Dev-mode helper */}
        {devUrl && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-xs space-y-2">
            <p className="font-semibold text-yellow-800">🛠 Dev mode — email not sent</p>
            <p className="text-yellow-700 break-all">
              <a href={devUrl} className="underline hover:text-yellow-900">{devUrl}</a>
            </p>
          </div>
        )}

        <div className="space-y-3 pt-2">
          <p className="text-xs text-center text-gray-400">
            Didn&apos;t receive it? Check your spam folder or{" "}
            <button
              onClick={() => { setSent(false); setDevUrl(null); }}
              className="text-green-600 font-medium hover:underline"
            >
              try again
            </button>.
          </p>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 w-full h-11 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
        <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
          <Mail className="w-6 h-6 text-green-600" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900">Forgot your password?</h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      {serverError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{serverError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField label="Email address" error={errors.email?.message} htmlFor="email" required>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </FormField>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Send Reset Link
        </Button>
      </form>
    </div>
  );
}
