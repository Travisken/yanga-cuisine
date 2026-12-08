"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { ImageUpload } from "./image-upload";
import { deleteCategory, saveCategory } from "@/actions/categories";
import { categoryInputSchema } from "@/lib/validations/category";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";

export interface CategoryRow extends Category {
  productCount: number;
}

interface FormState {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: string;
  isActive: boolean;
}

// text-base on mobile prevents iOS Safari from zooming into focused inputs
const control = "w-full rounded-sm border bg-surface px-3 py-2.5 text-base sm:text-sm";

function toForm(c: CategoryRow | null, nextOrder: number): FormState {
  return {
    name: c?.name ?? "",
    slug: c?.slug ?? "",
    description: c?.description ?? "",
    imageUrl: c?.imageUrl ?? "",
    displayOrder: String(c?.displayOrder ?? nextOrder),
    isActive: c?.isActive ?? true,
  };
}

function CategorySheet({ editing, nextOrder, onClose }: { editing: CategoryRow | null; nextOrder: number; onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toForm(editing, nextOrder));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = categoryInputSchema.safeParse({ ...form, displayOrder: Number(form.displayOrder) });
    if (!check.success) {
      const next: Record<string, string> = {};
      for (const i of check.error.issues) next[i.path.join(".")] ??= i.message;
      setErrors(next);
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const res = await saveCategory(editing?.id ?? null, check.data);
      if (res.ok) {
        toast.success(editing ? `“${check.data.name}” saved` : `“${check.data.name}” created`);
        router.refresh();
        onClose();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const border = (k: string) => (errors[k] ? "border-error" : "border-line");

  return (
    <Dialog.Root open onOpenChange={(o) => !o && !saving && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          className={cn(
            "sheet-content! fixed z-50 flex flex-col bg-main text-ink shadow-xl outline-none",
            // Mobile: bottom sheet
            "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-2xl border-t border-line",
            // Desktop: right-side sheet
            "sm:inset-y-0 sm:left-auto sm:right-0 sm:bottom-auto sm:h-dvh sm:max-h-none sm:w-[28rem] sm:max-w-full sm:rounded-none sm:border-l sm:border-t-0"
          )}
        >
          {/* Drag-handle affordance (mobile only) */}
          <div className="flex justify-center pt-2 sm:hidden" aria-hidden>
            <span className="h-1 w-10 rounded-full bg-line" />
          </div>

          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <Dialog.Title className="text-xl font-bold">{editing ? "Edit category" : "Add category"}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                Categories appear as picture tiles on the homepage and as filters on the menu.
              </Dialog.Description>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close"
              className="-mr-2 -mt-1 rounded-sm p-2 hover:bg-alt disabled:opacity-60"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            {/* Scrollable body */}
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
              <div>
                <label htmlFor="cat-name" className="mb-1 block text-sm font-semibold">Name</label>
                <input id="cat-name" value={form.name} onChange={(e) => set("name", e.target.value)} className={cn(control, border("name"))} />
                {errors.name && <p className="mt-1 text-sm text-error">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="cat-slug" className="mb-1 block text-sm font-semibold">Slug</label>
                <input id="cat-slug" value={form.slug} onChange={(e) => set("slug", e.target.value)} className={cn(control, border("slug"))} />
                <p className="mt-1 text-xs text-muted">Used in links like /menu?category=rice. Leave blank to create it from the name.</p>
                {errors.slug && <p className="mt-1 text-sm text-error">{errors.slug}</p>}
              </div>
              <div>
                <label htmlFor="cat-desc" className="mb-1 block text-sm font-semibold">Description (optional)</label>
                <input id="cat-desc" value={form.description} onChange={(e) => set("description", e.target.value)} className={cn(control, border("description"))} />
                {errors.description && <p className="mt-1 text-sm text-error">{errors.description}</p>}
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">Image</p>
                <ImageUpload folder="categories" inputId="category-image" value={form.imageUrl} alt={form.name} onChange={(u) => set("imageUrl", u)} />
                {errors.imageUrl && <p className="mt-1 text-sm text-error">{errors.imageUrl}</p>}
              </div>
              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 min-[420px]:items-end">
                <div>
                  <label htmlFor="cat-order" className="mb-1 block text-sm font-semibold">Display order</label>
                  <input id="cat-order" inputMode="numeric" value={form.displayOrder} onChange={(e) => set("displayOrder", e.target.value)} className={cn(control, border("displayOrder"))} />
                  {errors.displayOrder && <p className="mt-1 text-sm text-error">{errors.displayOrder}</p>}
                </div>
                <label className="flex items-center gap-2 py-2.5 text-sm">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4" />
                  Visible on the website
                </label>
              </div>
            </div>

            {/* Sticky footer */}
            <div className="flex gap-3 border-t border-line bg-main px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:px-6">
              <button type="button" onClick={onClose} disabled={saving} className="flex-1 rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt sm:flex-none">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="flex-1 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60 sm:flex-none">
                {saving ? "Saving…" : "Save category"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<{ editing: CategoryRow | null } | null>(null);
  const [toDelete, setToDelete] = useState<CategoryRow | null>(null);
  const [pending, startTransition] = useTransition();
  const nextOrder = categories.reduce((m, c) => Math.max(m, c.displayOrder + 1), 0);

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    startTransition(async () => {
      try {
        const res = await deleteCategory(target.id);
        if (res.ok) {
          toast.success(`“${target.name}” deleted`);
          router.refresh();
        } else toast.error(res.error);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
      setToDelete(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setSheet({ editing: null })} className="flex w-full items-center justify-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand sm:w-auto">
          <Plus className="size-4" aria-hidden /> Add category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-sm border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">No categories yet</p>
          <p className="mt-1 text-muted">Add one, or run <code>npm run seed</code> to load the starter categories.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id} className={cn("overflow-hidden rounded-sm border border-line bg-surface", !c.isActive && "opacity-60")}>
              <div className="relative aspect-[16/9] bg-alt">
                {c.imageUrl ? <Image src={c.imageUrl} alt="" fill sizes="(min-width:1024px) 20rem, (min-width:640px) 50vw, 100vw" className="object-cover" /> : <span className="flex size-full items-center justify-center text-sm text-muted">No image</span>}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{c.name}</h2>
                  <span className="rounded-sm bg-alt px-2 py-0.5 text-xs">{c.isActive ? "Visible" : "Hidden"}</span>
                </div>
                <p className="text-sm text-muted">{c.productCount} product{c.productCount === 1 ? "" : "s"} · order {c.displayOrder}</p>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setSheet({ editing: c })} aria-label={`Edit ${c.name}`} className="flex items-center gap-1.5 rounded-sm px-3 py-2 text-sm font-medium hover:bg-alt"><Pencil className="size-4" aria-hidden /> Edit</button>
                  <button type="button" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`} className="flex items-center gap-1.5 rounded-sm px-3 py-2 text-sm font-medium text-error hover:bg-alt"><Trash2 className="size-4" aria-hidden /> Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {sheet && <CategorySheet key={sheet.editing?.id ?? "new"} editing={sheet.editing} nextOrder={nextOrder} onClose={() => setSheet(null)} />}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete ${toDelete?.name ?? "category"}?`}
        description={
          toDelete && toDelete.productCount > 0
            ? `It still has ${toDelete.productCount} product${toDelete.productCount === 1 ? "" : "s"}, so it cannot be deleted. Move or delete them first, or hide the category instead.`
            : "This removes the category permanently."
        }
        confirmLabel="Delete category"
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}