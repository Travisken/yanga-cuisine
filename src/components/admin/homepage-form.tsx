"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ImageUpload } from "./image-upload";
import { saveHomepage } from "@/actions/homepage";
import { homepageInputSchema } from "@/lib/validations/homepage";
import type { HomepageContent } from "@/types";
import { cn } from "@/lib/utils";

const control = "w-full rounded-sm border bg-surface px-3 py-2.5 text-sm";
const card = "space-y-5 rounded-sm border border-line bg-surface p-5 md:p-6";

type TextKey = {
  [K in keyof HomepageContent]: HomepageContent[K] extends string ? K : never;
}[keyof HomepageContent];

export function HomepageForm({ initial }: { initial: HomepageContent }) {
  const [v, setV] = useState<HomepageContent>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof HomepageContent>(k: K, value: HomepageContent[K]) => setV((s) => ({ ...s, [k]: value }));

  function text(key: TextKey, label: string, opts?: { multiline?: boolean; hint?: string }) {
    const common = {
      id: key,
      value: v[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => set(key, e.target.value),
      className: cn(control, errors[key] ? "border-error" : "border-line"),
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

  function image(key: "heroImageUrl" | "introImageUrl" | "promoImageUrl", label: string, alt: string, hint: string) {
    return (
      <div>
        <p className="mb-2 text-sm font-semibold">{label}</p>
        <ImageUpload folder="homepage" inputId={key} value={v[key]} alt={alt} onChange={(u) => set(key, u)} />
        <p className="mt-2 text-xs text-muted">{hint}</p>
        {errors[key] && <p className="mt-1 text-sm text-error">{errors[key]}</p>}
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = homepageInputSchema.safeParse(v);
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
      const res = await saveHomepage(check.data);
      if (res.ok) toast.success("Homepage saved. The website updates within moments.");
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
      <section className={card} aria-labelledby="h-hero">
        <h2 id="h-hero" className="text-lg font-bold">Hero</h2>
        {text("heroHeadline", "Headline", { multiline: true, hint: "Press Enter to start a new line. Short and punchy works best." })}
        {text("heroDescription", "Supporting text", { multiline: true, hint: "Leave blank to use the short description from Business settings." })}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("heroPrimaryLabel", "Main button text")}
          {text("heroSecondaryLabel", "WhatsApp button text")}
        </div>
        {image("heroImageUrl", "Hero photo", v.heroImageAlt, "Square or near-square food photos work best. Leave empty to use the current plate photo.")}
        {text("heroImageAlt", "Photo description (alt text)")}
      </section>

      <section className={card} aria-labelledby="h-intro">
        <h2 id="h-intro" className="text-lg font-bold">Introduction</h2>
        {text("introHeading", "Heading")}
        {text("introBody", "Text", { multiline: true })}
        {image("introImageUrl", "Photo", v.introHeading, "Leave empty to use the current rice photo.")}
      </section>

      <section className={card} aria-labelledby="h-promo">
        <h2 id="h-promo" className="text-lg font-bold">Promotional banner</h2>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={v.promoActive} onChange={(e) => set("promoActive", e.target.checked)} className="size-4" />
          Show the banner on the homepage
        </label>
        {text("promoHeading", "Heading")}
        {text("promoDescription", "Description", { multiline: true })}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("promoCtaLabel", "Button text")}
          {text("promoCtaHref", "Button destination", { hint: "A page such as /menu, or a full link starting with https://" })}
        </div>
        {image("promoImageUrl", "Background photo (optional)", v.promoHeading, "A dark overlay is added so the text stays readable.")}
      </section>

      <p className="text-sm text-muted">Best sellers are chosen on each product (Products, then Edit, then “Best seller”). Gallery and testimonials have their own sections.</p>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-line bg-main/95 px-4 py-4 backdrop-blur md:mx-0 md:rounded-sm md:border">
        <Link href="/" target="_blank" className="rounded-sm border border-line px-5 py-2.5 text-sm font-semibold hover:bg-alt">Preview website</Link>
        <button type="submit" disabled={saving} className="rounded-sm bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
