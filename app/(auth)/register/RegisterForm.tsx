"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import {
  Eye,
  EyeOff,
  AlertCircle,
  Building2,
  Heart,
  Bike,
  Check,
} from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";

const roles = [
  {
    value: "donor" as const,
    icon: Building2,
    label: "Food Donor",
    description: "Restaurant, hotel, caterer, or individual with surplus food",
  },
  {
    value: "ngo" as const,
    icon: Heart,
    label: "NGO / Charity",
    description: "Verified organization distributing food to communities",
  },
  {
    value: "volunteer" as const,
    icon: Bike,
    label: "Volunteer",
    description: "Help pick up and deliver surplus food to those in need",
  },
];

const passwordChecks = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole =
    (searchParams.get("role") as "donor" | "ngo" | "volunteer") || "donor";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"donor" | "ngo" | "volunteer">(
    defaultRole
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: defaultRole },
  });

  // Register role field explicitly so RHF tracks it
  register("role");

  const passwordValue = watch("password") ?? "";

  const onRoleSelect = (role: "donor" | "ngo" | "volunteer") => {
    setSelectedRole(role);
    setValue("role", role, { shouldValidate: true });
  };

  const onSubmit = async (data: RegisterInput) => {
    setServerError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setServerError(json.error ?? "Registration failed. Please try again.");
        return;
      }

      // Auto sign-in after successful registration
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
        return;
      }

      // Redirect by role
      router.push(
        data.role === "ngo"       ? "/dashboard/ngo"
        : data.role === "volunteer" ? "/dashboard/volunteer"
        : "/dashboard/donor"
      );
      router.refresh();
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Join ZeroBite and start making an impact today
        </p>
      </div>

      {/* Error banner */}
      {serverError && (
        <div
          className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{serverError}</p>
        </div>
      )}

      {/* Google OAuth */}
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={handleGoogleSignIn}
        isLoading={isGoogleLoading}
        disabled={isSubmitting}
      >
        {!isGoogleLoading && (
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        Sign up with Google
      </Button>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-gray-50 px-3 text-gray-400 font-medium">
            or sign up with email
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Role Picker */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">
            I am joining as <span className="text-red-500">*</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            {roles.map(({ value, icon: Icon, label, description }) => (
              <button
                key={value}
                type="button"
                onClick={() => onRoleSelect(value)}
                className={cn(
                  "relative flex flex-col items-start p-3.5 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-sm",
                  selectedRole === value
                    ? "border-green-500 bg-green-50 ring-2 ring-green-500/20"
                    : "border-gray-200 bg-white hover:border-gray-300"
                )}
                aria-pressed={selectedRole === value}
              >
                {selectedRole === value && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <Check
                      className="w-2.5 h-2.5 text-white"
                      strokeWidth={3}
                    />
                  </span>
                )}
                <Icon
                  className={cn(
                    "w-5 h-5 mb-2",
                    selectedRole === value ? "text-green-600" : "text-gray-400"
                  )}
                />
                <p
                  className={cn(
                    "text-sm font-semibold",
                    selectedRole === value ? "text-green-700" : "text-gray-800"
                  )}
                >
                  {label}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 leading-tight">
                  {description}
                </p>
              </button>
            ))}
          </div>
          {errors.role && (
            <p className="text-xs text-red-600">{errors.role.message}</p>
          )}
          {/* Use a plain hidden input — role is managed via setValue */}
          <input type="hidden" value={selectedRole} readOnly />
        </div>

        {/* Full Name */}
        <FormField
          label="Full name"
          error={errors.name?.message}
          htmlFor="name"
          required
        >
          <Input
            id="name"
            type="text"
            placeholder="Your full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
        </FormField>

        {/* Email */}
        <FormField
          label="Email address"
          error={errors.email?.message}
          htmlFor="reg-email"
          required
        >
          <Input
            id="reg-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </FormField>

        {/* Organization name (NGO only) */}
        {selectedRole === "ngo" && (
          <FormField
            label="Organization name"
            error={errors.organizationName?.message}
            htmlFor="organizationName"
            required
          >
            <Input
              id="organizationName"
              type="text"
              placeholder="Your NGO or charity name"
              error={errors.organizationName?.message}
              {...register("organizationName")}
            />
          </FormField>
        )}

        {/* Phone */}
        <FormField
          label="Phone number"
          error={errors.phone?.message}
          htmlFor="phone"
          hint="Optional — for pickup coordination"
        >
          <Input
            id="phone"
            type="tel"
            placeholder="+91 98765 43210"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </FormField>

        {/* Password */}
        <FormField
          label="Password"
          error={errors.password?.message}
          htmlFor="reg-password"
          required
        >
          <div className="relative">
            <Input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              autoComplete="new-password"
              error={errors.password?.message}
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {/* Password strength checklist */}
          {passwordValue && (
            <div className="mt-2 space-y-1">
              {passwordChecks.map(({ label, test }) => {
                const passed = test(passwordValue);
                return (
                  <div
                    key={label}
                    className={cn(
                      "flex items-center gap-1.5 text-xs",
                      passed ? "text-green-600" : "text-gray-400"
                    )}
                  >
                    <div
                      className={cn(
                        "w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0",
                        passed
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      )}
                    >
                      {passed && (
                        <Check
                          className="w-2 h-2 text-white"
                          strokeWidth={3}
                        />
                      )}
                    </div>
                    {label}
                  </div>
                );
              })}
            </div>
          )}
        </FormField>

        {/* Confirm Password */}
        <FormField
          label="Confirm password"
          error={errors.confirmPassword?.message}
          htmlFor="confirmPassword"
          required
        >
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Repeat your password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              className="pr-11"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </FormField>

        {/* Terms */}
        <p className="text-xs text-gray-500 leading-relaxed">
          By creating an account you agree to our{" "}
          <Link
            href="/terms"
            className="text-green-600 font-medium hover:underline"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-green-600 font-medium hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
          disabled={isGoogleLoading}
        >
          Create account
        </Button>
      </form>

      {/* Login link */}
      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-green-600 hover:text-green-700 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
