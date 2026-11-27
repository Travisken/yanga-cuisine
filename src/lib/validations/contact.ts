import { z } from "zod";

const emailOrPhone = z
  .string()
  .trim()
  .min(1, "Enter an email address or phone number")
  .refine(
    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[\d\s-]{7,15}$/.test(v),
    "Enter a valid email address or phone number",
  );

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  contact: emailOrPhone,
  subject: z.string().trim().min(2, "Enter a subject").max(120),
  message: z.string().trim().min(10, "Write at least 10 characters").max(1500),
});

export type ContactInput = z.infer<typeof contactSchema>;
