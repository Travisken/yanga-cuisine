"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "./image-upload";
import { saveProduct } from "@/actions/products";
import { productInputSchema } from "@/lib/validations/product";
import type { Availability, Category, Product } from "@/types";
import { cn } from "@/lib/utils";

export const availabilityOptions: { value: Availability; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "limited", label: "Limited availability" },
  { value: "pre_order", label: "Pre-order" },
  { value: "seasonal", label: "Seasonal" },
  { value: "temporarily_unavailable", label: "Temporarily unavailable" },
  { value: "sold_out", label: "Sold out" },
];

interface FormValues {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: string;
  priceFrom: boolean;
  categoryId: string;
  isBestSeller: boolean;
  isActive: boolean;
  displayOrder: string;
  availability: Availability;
  imageUrl: string;
  imageAlt: string;
  variations: { name: string; price: string; description: string; availability: Availability }[];
}

const control = "w-full rounded-sm border bg-surface px-3 py-2.5 text-sm";
const card = "space-y-5 rounded-md border border-line bg-surface p-5 md:p-6";

function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: React.ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
}

function defaults(product: Product | null, nextOrder: number, categories: Category[]): FormValues {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    price: product?.price != null ? String(product.price) : "",
    priceFrom: product?.priceFrom ?? false,
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    isBestSeller: product?.isBestSeller ?? false,
    isActive: product?.isActive ?? true,
    displayOrder: String(product?.displayOrder ?? nextOrder),
    availability: product?.availability ?? "available",
    imageUrl: product?.imageUrl ?? "",
    imageAlt: product?.imageAlt ?? "",
    variations: (product?.variations ?? []).map((v) => ({
      name: v.name,
      price: String(v.price),
      description: v.description ?? "",
      availability: v.availability,
    })),
  };
}

export function ProductForm({ product, categories, nextOrder }: { product: Product | null; categories: Category[]; nextOrder: number }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const { register, control: rhf, handleSubmit, setError, getValues, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: defaults(product, nextOrder, categories),
  });
  const { fields, append, remove } = useFieldArray({ control: rhf, name: "variations" });
  const altText = useWatch({ control: rhf, name: "imageAlt" });

  const err = (name: string) => (errors as Record<string, { message?: string } | undefined>)[name]?.message;
  const hasVariations = fields.length > 0;

  async function onSubmit(v: FormValues) {
    const input = {
      ...v,
      price: v.price.trim() === "" ? null : Number(v.price),
      displayOrder: Number(v.displayOrder),
      variations: v.variations.map((x) => ({ ...x, price: x.price.trim() === "" ? NaN : Number(x.price) })),
    };
    const check = productInputSchema.safeParse(input);
    if (!check.success) {
      for (const issue of check.error.issues) setError(issue.path.join(".") as keyof FormValues, { message: issue.message });
      toast.error("Check the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveProduct(product?.id ?? null, check.data);
      if (res.ok) {
        toast.success(product ? "Product saved" : "Product created");
        router.push("/admin/products");
        router.refresh();
        return;
      }
      for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path as keyof FormValues, { message });
      toast.error(res.error);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const border = (name: string) => (err(name) ? "border-error" : "border-line");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-3xl space-y-6">
      <section className={card} aria-labelledby="basic">
        <h2 id="basic" className="text-lg font-bold">Basic information</h2>
        <Field label="Product name" htmlFor="name" error={err("name")}>
          <input id="name" className={cn(control, border("name"))} {...register("name")} />
        </Field>
        <Field label="Slug" htmlFor="slug" error={err("slug")} hint="Used in the page address. Leave blank to create it from the name.">
          <input id="slug" className={cn(control, border("slug"))} {...register("slug")} />
        </Field>
        <Field label="Short description" htmlFor="shortDescription" error={err("shortDescription")} hint="Shown on cards. Up to 160 characters.">
          <input id="shortDescription" className={cn(control, border("shortDescription"))} {...register("shortDescription")} />
        </Field>
        <Field label="Full description" htmlFor="description" error={err("description")}>
          <textarea id="description" rows={4} className={cn(control, border("description"))} {...register("description")} />
        </Field>
      </section>

      <section className={card} aria-labelledby="pricing">
        <h2 id="pricing" className="text-lg font-bold">Pricing</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Base price (₦)"
            htmlFor="price"
            error={err("price")}
            hint={hasVariations ? "Not used while options exist: each option has its own price." : "Leave blank to show “Ask for price”."}
          >
            <input id="price" inputMode="numeric" disabled={hasVariations} className={cn(control, border("price"), "disabled:opacity-50")} {...register("price")} />
          </Field>
          <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
            <input type="checkbox" disabled={hasVariations} className="size-4" {...register("priceFrom")} />
            Show as “from” price
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Options (sizes or portions)</h3>
            <button
              type="button"
              onClick={() => append({ name: "", price: "", description: "", availability: "available" })}
              disabled={fields.length >= 12}
              className="flex items-center gap-1.5 rounded-sm border border-line px-3 py-2 text-sm font-semibold hover:bg-alt disabled:opacity-50"
            >
              <Plus className="size-4" aria-hidden /> Add option
            </button>
          </div>
          {fields.length === 0 && <p className="text-sm text-muted">No options. This product has one price.</p>}
          {typeof err("variations") === "string" && <p className="text-sm text-error">{err("variations")}</p>}
          {fields.map((f, i) => {
            const e = errors.variations?.[i];
            return (
              <div key={f.id} className="grid gap-3 rounded-sm border border-line p-3 sm:grid-cols-[1.2fr_0.8fr_auto]">
                <Field label="Option name" htmlFor={`v-name-${i}`} error={e?.name?.message}>
                  <input id={`v-name-${i}`} placeholder="e.g. Small" className={cn(control, e?.name ? "border-error" : "border-line")} {...register(`variations.${i}.name`)} />
                </Field>
                <Field label="Price (₦)" htmlFor={`v-price-${i}`} error={e?.price?.message}>
                  <input id={`v-price-${i}`} inputMode="numeric" className={cn(control, e?.price ? "border-error" : "border-line")} {...register(`variations.${i}.price`)} />
                </Field>
                <button type="button" aria-label={`Remove option ${i + 1}`} onClick={() => remove(i)} className="self-end rounded-sm p-2.5 text-error hover:bg-alt">
                  <Trash2 className="size-4" />
                </button>
                <Field label="Description (optional)" htmlFor={`v-desc-${i}`}>
                  <input id={`v-desc-${i}`} className={cn(control, "border-line")} {...register(`variations.${i}.description`)} />
                </Field>
                <Field label="Availability" htmlFor={`v-av-${i}`}>
                  <select id={`v-av-${i}`} className={cn(control, "border-line")} {...register(`variations.${i}.availability`)}>
                    {availabilityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </Field>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted">Currency is Nigerian naira (₦).</p>
      </section>

      <section className={card} aria-labelledby="org">
        <h2 id="org" className="text-lg font-bold">Organisation</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="categoryId" error={err("categoryId")}>
            <select id="categoryId" className={cn(control, border("categoryId"))} {...register("categoryId")}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.isActive ? "" : " (hidden)"}</option>)}
            </select>
          </Field>
          <Field label="Display order" htmlFor="displayOrder" error={err("displayOrder")} hint="Lower numbers appear first.">
            <input id="displayOrder" inputMode="numeric" className={cn(control, border("displayOrder"))} {...register("displayOrder")} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" {...register("isBestSeller")} />
          Best seller (shown in “Our customer favourites”)
        </label>
      </section>

      <section className={card} aria-labelledby="media">
        <h2 id="media" className="text-lg font-bold">Media</h2>
        <Controller
          control={rhf}
          name="imageUrl"
          render={({ field }) => <ImageUpload folder="products" inputId="product-image" value={field.value} alt={altText} onChange={(url) => { field.onChange(url); if (url && !getValues("imageAlt")) setValue("imageAlt", getValues("name")); }} />}
        />
        {err("imageUrl") && <p className="text-sm text-error">{err("imageUrl")}</p>}
        <Field label="Alt text" htmlFor="imageAlt" error={err("imageAlt")} hint="Describe the photo for people using screen readers.">
          <input id="imageAlt" className={cn(control, border("imageAlt"))} {...register("imageAlt")} />
        </Field>
      </section>

      <section className={card} aria-labelledby="avail">
        <h2 id="avail" className="text-lg font-bold">Availability</h2>
        <Field label="Status" htmlFor="availability">
          <select id="availability" className={cn(control, "border-line")} {...register("availability")}>
            {availabilityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" {...register("isActive")} />
          Visible on the website
        </label>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-line bg-main/95 px-4 py-4 backdrop-blur md:mx-0 md:rounded-md md:border">
        <Link href="/admin/products" className="rounded-sm border border-line px-5 py-2.5 text-sm font-semibold hover:bg-alt">Cancel</Link>
        <button type="submit" disabled={saving} className="rounded-sm bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">
          {saving ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
      </div>
    </form>
  );
}
