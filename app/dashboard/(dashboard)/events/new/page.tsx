"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  title:       z.string().min(3).max(120),
  description: z.string().max(500).optional(),
  location:    z.string().min(3).max(200),
  city:        z.string().min(2).max(50),
  startTime:   z.string().min(1, "Start time required")
    .refine(v => new Date(v) > new Date(), "Start time must be in the future"),
  endTime:     z.string().min(1, "End time required"),
  attendees:   z.string().optional(),
}).refine(d => new Date(d.endTime) > new Date(d.startTime), {
  message: "End time must be after start time",
  path: ["endTime"],
});

type FormData = z.infer<typeof schema>;

export default function NewEventPage() {
  const router = useRouter();
  const { error: toastError } = useToast();
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const res  = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        attendees: data.attendees ? parseInt(data.attendees) : 0,
      }),
    });
    const json = await res.json();
    if (!res.ok) { toastError(json.error ?? "Failed to create event"); return; }
    setDone(true);
    setTimeout(() => router.push("/dashboard/events"), 1500);
  };

  if (done) return (
    <div className="p-8 max-w-xl mx-auto text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 className="w-8 h-8 text-green-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900">Event Created!</h2>
      <p className="text-sm text-gray-500 mt-2">Redirecting…</p>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <Link href="/dashboard/events"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Events
      </Link>
      <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Create Campus Event</h1>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormField label="Event Title" error={errors.title?.message} htmlFor="ev-title" required>
            <Input id="ev-title" placeholder="e.g. Annual Cultural Fest 2026" {...register("title")} error={errors.title?.message} />
          </FormField>
          <FormField label="Description" htmlFor="ev-desc">
            <textarea id="ev-desc" rows={3} placeholder="Brief description of the event…"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
              {...register("description")} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Location / Venue" error={errors.location?.message} htmlFor="ev-loc" required>
              <Input id="ev-loc" placeholder="Main Auditorium" {...register("location")} error={errors.location?.message} />
            </FormField>
            <FormField label="City" error={errors.city?.message} htmlFor="ev-city" required>
              <Input id="ev-city" placeholder="Mumbai" {...register("city")} error={errors.city?.message} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Time" error={errors.startTime?.message} htmlFor="ev-start" required>
              <Input id="ev-start" type="datetime-local" {...register("startTime")} error={errors.startTime?.message} />
            </FormField>
            <FormField label="End Time" error={errors.endTime?.message} htmlFor="ev-end" required>
              <Input id="ev-end" type="datetime-local" {...register("endTime")} error={errors.endTime?.message} />
            </FormField>
          </div>
          <FormField label="Expected Attendees" htmlFor="ev-attendees" hint="Optional">
            <Input id="ev-attendees" type="number" min="0" placeholder="200" {...register("attendees")} />
          </FormField>
          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Create Event
          </Button>
        </form>
      </div>
    </div>
  );
}
