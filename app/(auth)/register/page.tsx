import { Suspense } from "react";
import RegisterForm from "./RegisterForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account — ZeroBite",
  description: "Join ZeroBite as a food donor or NGO partner and start making an impact.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded-lg w-56" />
          <div className="h-5 bg-gray-100 rounded w-72" />
          <div className="h-11 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 bg-gray-100 rounded-xl" />
            <div className="h-24 bg-gray-100 rounded-xl" />
          </div>
          <div className="h-11 bg-gray-200 rounded-xl" />
          <div className="h-11 bg-gray-200 rounded-xl" />
          <div className="h-11 bg-green-200 rounded-xl" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
