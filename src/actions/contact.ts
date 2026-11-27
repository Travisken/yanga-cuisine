"use server";

import { headers } from "next/headers";
import { contactSchema } from "@/lib/validations/contact";
import { rateLimit } from "@/lib/rate-limit";
import { saveContactMessage } from "@/services/enquiries";

export type ContactResult = { ok: true } | { ok: false; error: string };

export async function submitContact(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields and try again." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) {
    return { ok: false, error: "Too many messages. Please wait a few minutes and try again." };
  }

  let res;
  try {
    res = await saveContactMessage(parsed.data);
  } catch (err) {
    console.error("Contact message failed", err);
    return { ok: false, error: "We could not save your message. Please try again or contact us on WhatsApp." };
  }
  if (res.ok) return { ok: true };
  if (res.reason === "not_configured") {
    return { ok: false, error: "The message form is not switched on yet. Please contact us on WhatsApp or by phone instead." };
  }
  return { ok: false, error: "We could not save your message. Please try again or contact us on WhatsApp." };
}
