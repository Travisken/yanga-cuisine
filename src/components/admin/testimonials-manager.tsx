
"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { ImageUpload } from "./image-upload";
import { deleteTestimonial, saveTestimonial } from "@/actions/testimonials";
import { testimonialInputSchema } from "@/lib/validations/testimonials";
import type { Testimonial } from "@/types";
import { cn } from "@/lib/utils";

interface FormState {
  name: string;
  text: string;
  rating: string;
  photoUrl: string;
  nameApproved: boolean;
  isActive: boolean;
  displayOrder: string;
}

const control =
  "w-full rounded-sm border bg-surface px-3 py-2.5 text-sm";

function TestimonialSheet({
  editing,
  nextOrder,
  onClose,
}: {
  editing: Testimonial | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const router = useRouter();

  const [f, setF] = useState<FormState>({
    name: editing?.name ?? "",
    text: editing?.text ?? "",
    rating: String(editing?.rating ?? 0),
    photoUrl: editing?.photoUrl ?? "",
    nameApproved: editing?.nameApproved ?? false,
    isActive: editing?.isActive ?? true,
    displayOrder: String(editing?.displayOrder ?? nextOrder),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(
    k: K,
    v: FormState[K]
  ) => setF((s) => ({ ...s, [k]: v }));

  const border = (k: string) =>
    errors[k] ? "border-error" : "border-line";

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const check = testimonialInputSchema.safeParse({
      ...f,
      rating: Number(f.rating),
      displayOrder: Number(f.displayOrder),
    });

    if (!check.success) {
      const next: Record<string, string> = {};

      for (const i of check.error.issues) {
        next[i.path.join(".")] ??= i.message;
      }

      setErrors(next);
      return;
    }

    setSaving(true);
    setErrors({});

    try {
      const res = await saveTestimonial(
        editing?.id ?? null,
        check.data
      );

      if (res.ok) {
        toast.success(editing ? "Review saved" : "Review added");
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
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/60" />

        <Dialog.Content
          onEscapeKeyDown={(e) => {
            if (saving) e.preventDefault();
          }}
          onPointerDownOutside={(e) => {
            if (saving) e.preventDefault();
          }}
          className={cn(
            "sheet-content fixed inset-x-0 bottom-0 z-50",
            "flex max-h-[92dvh] w-full max-w-full flex-col",
            "overflow-y-auto rounded-t-2xl",
            "border border-line bg-main p-6 text-ink shadow-xl",
            "sm:inset-y-0 sm:left-auto sm:right-0",
            "sm:h-dvh sm:max-h-none sm:w-[28rem]",
            "sm:rounded-none sm:border-y-0 sm:border-r-0"
          )}
        >
          <div className="shrink-0">
            <Dialog.Title className="text-xl font-bold">
              {editing ? "Edit review" : "Add review"}
            </Dialog.Title>

            <Dialog.Description className="mt-1 text-sm text-muted">
              Only add reviews a real customer gave you, and keep their
              words as they wrote them.
            </Dialog.Description>
          </div>

          <form
            onSubmit={submit}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="t-text"
                className="mb-1 block text-sm font-semibold"
              >
                Review
              </label>

              <textarea
                id="t-text"
                rows={4}
                value={f.text}
                onChange={(e) => set("text", e.target.value)}
                className={cn(control, border("text"))}
              />

              {errors.text && (
                <p className="mt-1 text-sm text-error">
                  {errors.text}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="t-name"
                className="mb-1 block text-sm font-semibold"
              >
                Customer name
              </label>

              <input
                id="t-name"
                value={f.name}
                onChange={(e) => set("name", e.target.value)}
                className={cn(control, border("name"))}
              />

              {errors.name && (
                <p className="mt-1 text-sm text-error">
                  {errors.name}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.nameApproved}
                onChange={(e) =>
                  set("nameApproved", e.target.checked)
                }
                className="mt-0.5 size-4"
              />

              <span>
                The customer agreed to have their name shown. If
                unticked, the review shows as “Customer”.
              </span>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="t-rating"
                  className="mb-1 block text-sm font-semibold"
                >
                  Rating
                </label>

                <select
                  id="t-rating"
                  value={f.rating}
                  onChange={(e) => set("rating", e.target.value)}
                  className={cn(control, "border-line")}
                >
                  <option value="0">No rating</option>

                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} star{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="t-order"
                  className="mb-1 block text-sm font-semibold"
                >
                  Display order
                </label>

                <input
                  id="t-order"
                  inputMode="numeric"
                  value={f.displayOrder}
                  onChange={(e) =>
                    set("displayOrder", e.target.value)
                  }
                  className={cn(control, border("displayOrder"))}
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold">
                Customer photo (optional, only with their permission)
              </p>

              <ImageUpload
                folder="testimonials"
                inputId="testimonial-photo"
                value={f.photoUrl}
                alt={f.name || "Customer"}
                onChange={(u) => set("photoUrl", u)}
              />

              {errors.photoUrl && (
                <p className="mt-1 text-sm text-error">
                  {errors.photoUrl}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.isActive}
                onChange={(e) =>
                  set("isActive", e.target.checked)
                }
                className="size-4"
              />

              Visible on the website
            </label>

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save review"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function TestimonialsManager({
  items,
}: {
  items: Testimonial[];
}) {
  const router = useRouter();

  const [dialog, setDialog] = useState<{
    editing: Testimonial | null;
  } | null>(null);

  const [toDelete, setToDelete] = useState<Testimonial | null>(null);

  const [pending, startTransition] = useTransition();

  const nextOrder = items.reduce(
    (m, i) => Math.max(m, i.displayOrder + 1),
    0
  );

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;

    startTransition(async () => {
      try {
        const res = await deleteTestimonial(target.id);

        if (res.ok) {
          toast.success("Review deleted");
          router.refresh();
        } else {
          toast.error(res.error);
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
      }

      setToDelete(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setDialog({ editing: null })}
          className="flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand"
        >
          <Plus className="size-4" aria-hidden />
          Add review
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-sm border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">No reviews yet</p>
          <p className="mt-1 text-muted">
            The reviews section stays hidden on the website until you add one.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((t) => (
            <li
              key={t.id}
              className={cn(
                "flex flex-col gap-3 rounded-sm border border-line bg-surface p-5",
                !t.isActive && "opacity-60"
              )}
            >
              <div className="flex items-start gap-3">
                {t.photoUrl && (
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={t.photoUrl}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex-1">
                  <p className="font-semibold">
                    {t.nameApproved && t.name ? t.name : "Customer"}
                  </p>

                  {t.rating > 0 && (
                    <p
                      className="flex gap-0.5 text-warning"
                      aria-label={`${t.rating} out of 5 stars`}
                    >
                      {Array.from({ length: t.rating }, (_, i) => (
                        <Star
                          key={i}
                          className="size-3.5 fill-current"
                          aria-hidden
                        />
                      ))}
                    </p>
                  )}
                </div>

                <span className="rounded-sm bg-alt px-2 py-0.5 text-xs">
                  {t.isActive ? "Visible" : "Hidden"}
                </span>
              </div>

              <p className="line-clamp-4 text-sm text-muted">
                “{t.text}”
              </p>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setDialog({ editing: t })}
                  aria-label="Edit review"
                  className="rounded-sm p-2 hover:bg-alt"
                >
                  <Pencil className="size-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setToDelete(t)}
                  aria-label="Delete review"
                  className="rounded-sm p-2 text-error hover:bg-alt"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialog && (
        <TestimonialSheet
          key={dialog.editing?.id ?? "new"}
          editing={dialog.editing}
          nextOrder={nextOrder}
          onClose={() => setDialog(null)}
        />
      )}

      {/* Original confirmation dialog remains unchanged */}
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this review?"
        description="It is removed from the website permanently. To keep it but hide it, edit it and untick “Visible on the website”."
        confirmLabel="Delete review"
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
