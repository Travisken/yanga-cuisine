import { z } from "zod";

export const testimonialInputSchema = z
  .object({
    name: z.string().trim().max(80),
    text: z.string().trim().min(10, "Write the review (at least 10 characters)").max(400, "Keep it under 400 characters"),
    rating: z.number().int().min(0).max(5),
    photoUrl: z
      .string()
      .trim()
      .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//.test(v), "Use the image uploader"),
    nameApproved: z.boolean(),
    isActive: z.boolean(),
    displayOrder: z.number({ error: "Enter a number" }).int().min(0).max(9999),
  })
  .superRefine((v, ctx) => {
    if (v.nameApproved && !v.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Enter the name the customer agreed to share" });
  });
export type TestimonialInput = z.infer<typeof testimonialInputSchema>;
