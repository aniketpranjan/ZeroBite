import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, "Full name is required")
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name is too long"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z.enum(["donor", "ngo", "volunteer"], {
      error: "Please select your role",
    }),
    organizationName: z.string().optional(),
    phone: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^[+]?[\d\s\-()]{7,15}$/.test(val),
        "Enter a valid phone number"
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) =>
      data.role !== "ngo" ||
      (data.organizationName && data.organizationName.trim().length > 0),
    {
      message: "Organization name is required for NGOs",
      path: ["organizationName"],
    }
  );

export type LoginInput  = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
