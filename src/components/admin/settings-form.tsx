"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveSettings } from "@/actions/settings";
import { settingsInputSchema } from "@/lib/validations/settings";
import type { SiteSettings } from "@/types";
import { cn } from "@/lib/utils";

type Values = Required<Omit<SiteSettings, "openingHours" | "mapEmbedUrl">> & { openingHours: { label: string; hours: string }[] };

const control = "w-full rounded-sm border bg-surface px-3 py-2.5 text-sm";
const card = "space-y-5 rounded-sm border border-line bg-surface p-5 md:p-6";

function normalise(s: SiteSettings): Values {
  return {
    businessName: s.businessName,
    tagline: s.tagline,
    description: s.description,
    whatsappNumber: s.whatsappNumber,
    phone: s.phone,
    instagramUrl: s.instagramUrl,
    facebookUrl: s.facebookUrl ?? "",
    tiktokUrl: s.tiktokUrl ?? "",
    address: s.address,
    mapsUrl: s.mapsUrl ?? "",
    openingHours: s.openingHours,
    deliveryInfo: s.deliveryInfo,
    seoTitle: s.seoTitle ?? "",
    seoDescription: s.seoDescription ?? "",
  };
}

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [v, setV] = useState<Values>(() => normalise(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof Values>(k: K, value: Values[K]) => setV((s) => ({ ...s, [k]: value }));
  const border = (k: string) => (errors[k] ? "border-error" : "border-line");

  function text(key: Exclude<keyof Values, "openingHours">, label: string, opts?: { hint?: string; multiline?: boolean; placeholder?: string }) {
    const common = {
      id: key,
      value: v[key],
      placeholder: opts?.placeholder,
      onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => set(key, e.target.value as Values[typeof key]),
      className: cn(control, border(key)),
      "aria-invalid": errors[key] ? true : undefined,
    };
    return (
      <div>
        <label htmlFor={key} className="mb-1.5 block text-sm font-semibold">{label}</label>
        {opts?.multiline ? <textarea rows={3} {...common} /> : <input {...common} />}
        {opts?.hint && !errors[key] && <p className="mt-1 text-xs text-muted">{opts.hint}</p>}
        {errors[key] && <p className="mt-1 text-sm text-error">{errors[key]}</p>}
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = settingsInputSchema.safeParse(v);
    if (!check.success) {
      const next: Record<string, string> = {};
      for (const i of check.error.issues) next[i.path.join(".")] ??= i.message;
      setErrors(next);
      toast.error("Check the highlighted fields.");
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const res = await saveSettings(check.data);
      if (res.ok) toast.success("Settings saved. The website updates within moments.");
      else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-6">
      <section className={card} aria-labelledby="s-general">
        <h2 id="s-general" className="text-lg font-bold">General</h2>
        {text("businessName", "Business name")}
        {text("tagline", "Tagline")}
        {text("description", "Short description", { multiline: true, hint: "Shown on the homepage hero." })}
      </section>

      <section className={card} aria-labelledby="s-contact">
        <h2 id="s-contact" className="text-lg font-bold">Contact</h2>
        {text("whatsappNumber", "WhatsApp number", { placeholder: "+2348012345678", hint: "International format with the country code, no leading 0. This is where every order is sent." })}
        {text("phone", "Phone number (shown on the Contact page)")}
      </section>

      <section className={card} aria-labelledby="s-social">
        <h2 id="s-social" className="text-lg font-bold">Social media</h2>
        {text("instagramUrl", "Instagram link", { placeholder: "https://instagram.com/…" })}
        {text("facebookUrl", "Facebook link")}
        {text("tiktokUrl", "TikTok link")}
      </section>

      <section className={card} aria-labelledby="s-location">
        <h2 id="s-location" className="text-lg font-bold">Location</h2>
        {text("address", "Address")}
        {text("mapsUrl", "Google Maps link", { hint: "Paste the share link from Google Maps for the exact spot. Leave blank to use an address search link." })}
      </section>

      <section className={card} aria-labelledby="s-hours">
        <div className="flex items-center justify-between">
          <h2 id="s-hours" className="text-lg font-bold">Opening hours</h2>
          <button
            type="button"
            disabled={v.openingHours.length >= 10}
            onClick={() => set("openingHours", [...v.openingHours, { label: "", hours: "" }])}
            className="flex items-center gap-1.5 rounded-sm border border-line px-3 py-2 text-sm font-semibold hover:bg-alt disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden /> Add row
          </button>
        </div>
        {v.openingHours.length === 0 && <p className="text-sm text-muted">No opening hours will be shown.</p>}
        {v.openingHours.map((row, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <label htmlFor={`h-label-${i}`} className="sr-only">Days</label>
              <input id={`h-label-${i}`} placeholder="Monday to Saturday" value={row.label} onChange={(e) => set("openingHours", v.openingHours.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))} className={cn(control, border(`openingHours.${i}.label`))} />
              {errors[`openingHours.${i}.label`] && <p className="mt-1 text-sm text-error">{errors[`openingHours.${i}.label`]}</p>}
            </div>
            <div>
              <label htmlFor={`h-hours-${i}`} className="sr-only">Hours</label>
              <input id={`h-hours-${i}`} placeholder="10:00 AM to 8:00 PM" value={row.hours} onChange={(e) => set("openingHours", v.openingHours.map((r, j) => (j === i ? { ...r, hours: e.target.value } : r)))} className={cn(control, border(`openingHours.${i}.hours`))} />
              {errors[`openingHours.${i}.hours`] && <p className="mt-1 text-sm text-error">{errors[`openingHours.${i}.hours`]}</p>}
            </div>
            <button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => set("openingHours", v.openingHours.filter((_, j) => j !== i))} className="rounded-sm p-2.5 text-error hover:bg-alt">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </section>

      <section className={card} aria-labelledby="s-delivery">
        <h2 id="s-delivery" className="text-lg font-bold">Delivery</h2>
        {text("deliveryInfo", "Delivery information", { multiline: true, hint: "Areas covered, fees, minimum order. Only write what is confirmed." })}
        <p className="text-xs text-muted">Currency is Nigerian naira (₦).</p>
      </section>

      <section className={card} aria-labelledby="s-seo">
        <h2 id="s-seo" className="text-lg font-bold">Search engines (SEO)</h2>
        {text("seoTitle", "Default page title", { hint: "Under 70 characters. Leave blank to use the business name and tagline." })}
        {text("seoDescription", "Default description", { multiline: true, hint: "Under 160 characters. Leave blank to use the short description." })}
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-line bg-main/95 px-4 py-4 backdrop-blur md:mx-0 md:rounded-sm md:border">
        <Link href="/" target="_blank" className="rounded-sm border border-line px-5 py-2.5 text-sm font-semibold hover:bg-alt">Preview website</Link>
        <button type="submit" disabled={saving} className="rounded-sm bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
