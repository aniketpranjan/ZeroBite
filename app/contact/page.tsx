"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Leaf, ArrowLeft, Mail, Globe, ExternalLink,
  CheckCircle2, AlertCircle, MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

const schema = z.object({
  name:    z.string().min(2, "Name must be at least 2 characters").max(60),
  email:   z.string().min(1, "Email is required").email("Enter a valid email"),
  subject: z.string().min(3, "Subject must be at least 3 characters").max(120),
  message: z.string().min(10, "Please write a bit more (min 10 characters)").max(2000),
});
type FormData = z.infer<typeof schema>;

const contacts = [
  {
    icon: Mail,
    label: "Email",
    value: "hello@zerobite.app",
    href: "mailto:hello@zerobite.app",
  },
  {
    icon: Globe,
    label: "GitHub",
    value: "github.com/aniketpranjan",
    href: "https://github.com",
  },
  {
    icon: ExternalLink,
    label: "LinkedIn",
    value: "linkedin.com/in/aniketpranjan",
    href: "https://linkedin.com",
  },
];

const faqs = [
  {
    q: "How do I become a verified NGO on ZeroBite?",
    a: "Register with the NGO role. An admin will review your account and toggle your verification status. You can browse listings while verification is pending.",
  },
  {
    q: "I'm a donor and no NGOs are claiming my listings. Why?",
    a: "Make sure your listing has a clear title, accurate pickup address, and a reasonable deadline. NGOs receive real-time notifications — if no one claims it, the food may be outside their service area.",
  },
  {
    q: "Can I use ZeroBite for commercial food resale?",
    a: "No. ZeroBite is strictly for charitable food redistribution. Commercial use is a violation of our Terms of Service.",
  },
  {
    q: "How do I delete my account?",
    a: "Go to Dashboard → Settings and use the contact form to request account deletion. We'll process it within 48 hours.",
  },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  // In a real deployment you'd wire this to an email API (Resend, etc.)
  const onSubmit = async (data: FormData) => {
    setServerError("");
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 800));
    console.log("[CONTACT_FORM]", data);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-sm">
              Zero<span className="text-green-600">Bite</span>
            </span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Title */}
        <div>
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            Get in Touch
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900">Contact Us</h1>
          <p className="mt-2 text-gray-500">
            Have a question, feedback, or want to partner with ZeroBite? We&apos;d love to hear from you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left — form */}
          <div>
            {sent ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center space-y-4">
                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Message sent!</h2>
                <p className="text-sm text-gray-500">
                  Thanks for reaching out. We&apos;ll get back to you within 24–48 hours.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="text-sm text-green-600 font-medium hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-2 mb-6">
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  <h2 className="text-base font-bold text-gray-900">Send a Message</h2>
                </div>

                {serverError && (
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4" role="alert">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    {serverError}
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Your Name" error={errors.name?.message} htmlFor="c-name" required>
                      <Input id="c-name" placeholder="Ravi Sharma"
                        error={errors.name?.message} {...register("name")} />
                    </FormField>
                    <FormField label="Email" error={errors.email?.message} htmlFor="c-email" required>
                      <Input id="c-email" type="email" placeholder="you@example.com"
                        error={errors.email?.message} {...register("email")} />
                    </FormField>
                  </div>

                  <FormField label="Subject" error={errors.subject?.message} htmlFor="c-subject" required>
                    <Input id="c-subject" placeholder="e.g. Partnership enquiry"
                      error={errors.subject?.message} {...register("subject")} />
                  </FormField>

                  <FormField label="Message" error={errors.message?.message} htmlFor="c-message" required>
                    <textarea
                      id="c-message"
                      rows={5}
                      placeholder="Tell us how we can help…"
                      className={`w-full rounded-xl border px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${errors.message ? "border-red-400" : "border-gray-200 hover:border-gray-300"}`}
                      {...register("message")}
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>
                    )}
                  </FormField>

                  <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
                    Send Message
                  </Button>
                </form>
              </div>
            )}
          </div>

          {/* Right — contact details + FAQ */}
          <div className="space-y-6">
            {/* Contact links */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-gray-900">Other Ways to Reach Us</h2>
              {contacts.map(({ icon: Icon, label, value, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                  <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-green-100 transition-colors">
                    <Icon className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">{label}</p>
                    <p className="text-sm text-gray-800 font-medium">{value}</p>
                  </div>
                </a>
              ))}
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
              <h2 className="text-base font-bold text-gray-900">Frequently Asked Questions</h2>
              {faqs.map(({ q, a }) => (
                <div key={q} className="space-y-1.5">
                  <p className="text-sm font-semibold text-gray-800">{q}</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
