import { z } from "zod";
import { localToIso } from "@/lib/announcements";

const cloudImage = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//.test(v), "Use the image uploader");

const href = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^\/\S*$/.test(v) || /^https:\/\/\S+$/.test(v), "Use a page like /menu or a full link starting with https://");

const localDateTime = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) && localToIso(v) !== null, "Pick a valid date and time");

export const announcementInputSchema = z
  .object({
    type: z.enum(["event", "tickets", "sale", "news"]),
    title: z.string().trim().min(2, "Enter a headline").max(70, "Keep it under 70 characters"),
    message: z.string().trim().max(200, "Keep it under 200 characters"),
    ctaMode: z.enum(["none", "link", "whatsapp"]),
    ctaLabel: z.string().trim().max(30, "Keep it under 30 characters"),
    ctaHref: href,
    imageUrl: cloudImage,
    eventAt: localDateTime,
    venue: z.string().trim().max(80),
    priceNote: z.string().trim().max(60, "Keep it under 60 characters"),
    startsAt: localDateTime,
    endsAt: localDateTime,
    showInBar: z.boolean(),
    showOnHome: z.boolean(),
    isActive: z.boolean(),
    displayOrder: z.number({ error: "Enter a number" }).int().min(0).max(9999),
  })
  .superRefine((v, ctx) => {
    const need = (key: "ctaLabel" | "ctaHref" | "eventAt", message: string) => {
      if (!v[key]) ctx.addIssue({ code: "custom", path: [key], message });
    };
    if (v.ctaMode !== "none") need("ctaLabel", "Enter the button text");
    if (v.ctaMode === "link") need("ctaHref", "Enter where the button goes");
    if (v.type === "event") need("eventAt", "Enter the date and time of the event");
    if (!v.showInBar && !v.showOnHome) ctx.addIssue({ code: "custom", path: ["showInBar"], message: "Show it in the top bar, on the homepage, or both" });
    if (v.startsAt && v.endsAt && v.endsAt <= v.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "The end must be after the start" });
  });

export type AnnouncementInput = z.infer<typeof announcementInputSchema>;
