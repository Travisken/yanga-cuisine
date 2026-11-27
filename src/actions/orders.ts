"use server";

import { headers } from "next/headers";
import { orderEnquirySchema } from "@/lib/validations/content";
import { rateLimit } from "@/lib/rate-limit";
import { saveOrderEnquiry } from "@/services/enquiries";

export type EnquiryResult = { ok: true } | { ok: false; error: string };

export async function submitOrderEnquiry(input: unknown): Promise<EnquiryResult> {
  const parsed = orderEnquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid enquiry." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`order:${ip}`, 10, 60_000)) return { ok: false, error: "Too many requests." };

  try {
    const res = await saveOrderEnquiry(parsed.data);
    return res.ok ? { ok: true } : { ok: false, error: res.reason };
  } catch (err) {
    console.error("Order enquiry failed", err);
    return { ok: false, error: "save_failed" };
  }
}
