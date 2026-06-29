import { Suspense } from "react";
import LoginForm from "./LoginForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In — ZeroBite",
  description: "Sign in to your ZeroBite account to manage food donations.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded-lg w-48" />
          <div className="h-5 bg-gray-100 rounded w-64" />
          <div className="h-11 bg-gray-200 rounded-xl" />
          <div className="h-11 bg-gray-200 rounded-xl" />
          <div className="h-11 bg-green-200 rounded-xl" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
