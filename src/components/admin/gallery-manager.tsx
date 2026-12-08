"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { ImageUpload } from "./image-upload";
import { deleteGalleryItem, saveGalleryItem } from "@/actions/gallery";
import { galleryInputSchema } from "@/lib/validations/gallery";
import type { AdminGalleryItem } from "@/types";
import { cn } from "@/lib/utils";

interface FormState {
  type: "image" | "video";
  url: string;
  alt: string;
  caption: string;
  shape: "landscape" | "portrait" | "square";
  displayOrder: string;
  isActive: boolean;
}

const control = "w-full rounded-sm border bg-surface px-3 py-2.5 text-sm";

function GalleryDialog({ editing, nextOrder, onClose }: { editing: AdminGalleryItem | null; nextOrder: number; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState<FormState>({
    type: editing?.type ?? "image",
    url: editing?.src ?? "",
    alt: editing?.alt ?? "",
    caption: editing?.caption ?? "",
    shape: editing?.shape ?? "landscape",
    displayOrder: String(editing?.displayOrder ?? nextOrder),
    isActive: editing?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const border = (k: string) => (errors[k] ? "border-error" : "border-line");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = galleryInputSchema.safeParse({ ...f, displayOrder: Number(f.displayOrder) });
    if (!check.success) {
      const next: Record<string, string> = {};
      for (const i of check.error.issues) next[i.path.join(".")] ??= i.message;
      setErrors(next);
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const res = await saveGalleryItem(editing?.id ?? null, check.data);
      if (res.ok) {
        toast.success(editing ? "Gallery item saved" : "Added to the gallery");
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

  return (
    <Dialog.Root open onOpenChange={(o) => !o && !saving && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content className="dialog-content bg-main text-ink fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[min(94vw,32rem)] -translate-x-1/2 -translate-y-1/2 !min-h-0 overflow-y-auto rounded-sm border border-line p-6 shadow-xl">
          <Dialog.Title className="text-xl font-bold">{editing ? "Edit gallery item" : "Add to gallery"}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">Photos and short videos of your food, kitchen and customers.</Dialog.Description>
          <form onSubmit={submit} noValidate className="mt-5 space-y-4">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Type</legend>
              <div className="flex gap-4 text-sm">
                {(["image", "video"] as const).map((t) => (
                  <label key={t} className="flex items-center gap-2">
                    <input type="radio" name="gtype" checked={f.type === t} disabled={Boolean(editing)} onChange={() => setF((s) => ({ ...s, type: t, url: "" }))} />
                    {t === "image" ? "Photo" : "Video"}
                  </label>
                ))}
              </div>
              {editing && <p className="mt-1 text-xs text-muted">To change the type, add a new item instead.</p>}
            </fieldset>
            <div>
              <ImageUpload key={f.type} folder="gallery" kind={f.type} inputId="gallery-file" value={f.url} alt={f.alt} onChange={(u) => set("url", u)} />
              {f.type === "video" && <p className="mt-2 text-xs text-muted">MP4, WebM or MOV up to 60 MB. A cover frame is created automatically.</p>}
              {errors.url && <p className="mt-1 text-sm text-error">{errors.url}</p>}
            </div>
            <div>
              <label htmlFor="g-alt" className="mb-1 block text-sm font-semibold">Description (for screen readers)</label>
              <input id="g-alt" value={f.alt} onChange={(e) => set("alt", e.target.value)} className={cn(control, border("alt"))} />
              {errors.alt && <p className="mt-1 text-sm text-error">{errors.alt}</p>}
            </div>
            <div>
              <label htmlFor="g-cap" className="mb-1 block text-sm font-semibold">Caption (optional)</label>
              <input id="g-cap" value={f.caption} onChange={(e) => set("caption", e.target.value)} className={cn(control, border("caption"))} />
              {errors.caption && <p className="mt-1 text-sm text-error">{errors.caption}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="g-shape" className="mb-1 block text-sm font-semibold">Shape in the grid</label>
                <select id="g-shape" value={f.shape} onChange={(e) => set("shape", e.target.value as FormState["shape"])} className={cn(control, "border-line")}>
                  <option value="landscape">Wide</option>
                  <option value="portrait">Tall</option>
                  <option value="square">Large square</option>
                </select>
              </div>
              <div>
                <label htmlFor="g-order" className="mb-1 block text-sm font-semibold">Display order</label>
                <input id="g-order" inputMode="numeric" value={f.displayOrder} onChange={(e) => set("displayOrder", e.target.value)} className={cn(control, border("displayOrder"))} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4" />
              Visible on the website
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} disabled={saving} className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function GalleryManager({ items }: { items: AdminGalleryItem[] }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<{ editing: AdminGalleryItem | null } | null>(null);
  const [toDelete, setToDelete] = useState<AdminGalleryItem | null>(null);
  const [pending, startTransition] = useTransition();
  const nextOrder = items.reduce((m, i) => Math.max(m, i.displayOrder + 1), 0);

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    startTransition(async () => {
      try {
        const res = await deleteGalleryItem(target.id);
        if (res.ok) {
          toast.success("Removed from the gallery");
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
        <button type="button" onClick={() => setDialog({ editing: null })} className="flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">
          <Plus className="size-4" aria-hidden /> Add photo or video
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-sm border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">The gallery is empty</p>
          <p className="mt-1 text-muted">Add real photos and videos of your food. Only visible items appear on the website.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((i) => (
            <li key={i.id} className={cn("overflow-hidden rounded-sm border border-line bg-surface", !i.isActive && "opacity-60")}>
              <div className="relative aspect-square bg-alt">
                <Image src={i.type === "video" ? (i.poster ?? i.src) : i.src} alt={i.alt} fill sizes="(min-width:1024px) 16rem, 50vw" className="object-cover" />
                {i.type === "video" && <span className="absolute inset-0 flex items-center justify-center bg-black/30"><Play className="size-8 fill-white text-white" aria-hidden /></span>}
              </div>
              <div className="space-y-2 p-3">
                <p className="line-clamp-2 text-sm">{i.caption || i.alt}</p>
                <p className="text-xs text-muted">{i.type === "video" ? "Video" : "Photo"} · {i.isActive ? "Visible" : "Hidden"} · order {i.displayOrder}</p>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setDialog({ editing: i })} aria-label={`Edit ${i.alt}`} className="rounded-sm p-2 hover:bg-alt"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => setToDelete(i)} aria-label={`Delete ${i.alt}`} className="rounded-sm p-2 text-error hover:bg-alt"><Trash2 className="size-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialog && <GalleryDialog key={dialog.editing?.id ?? "new"} editing={dialog.editing} nextOrder={nextOrder} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={toDelete !== null}
        title="Remove from the gallery?"
        description="It disappears from the website. The file stays in your Cloudinary account."
        confirmLabel="Remove"
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
