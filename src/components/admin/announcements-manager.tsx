"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CalendarDays,
  Eye,
  EyeOff,
  MapPin,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { ImageUpload } from "./image-upload";
import {
  deleteAnnouncement,
  saveAnnouncement,
  setAnnouncementActive,
} from "@/actions/announcements";
import { announcementInputSchema } from "@/lib/validations/announcements";
import {
  formatEventDate,
  isoToLocal,
  statusOf,
  typeMeta,
  type AnnouncementStatus,
} from "@/lib/announcements";
import type {
  Announcement,
  AnnouncementCtaMode,
  AnnouncementType,
} from "@/types";
import { cn } from "@/lib/utils";

interface FormState {
  type: AnnouncementType;
  title: string;
  message: string;
  ctaMode: AnnouncementCtaMode;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  eventAt: string;
  venue: string;
  priceNote: string;
  startsAt: string;
  endsAt: string;
  showInBar: boolean;
  showOnHome: boolean;
  isActive: boolean;
  displayOrder: string;
}

// text-base on mobile stops iOS Safari zooming into focused inputs; min-w-0 stops date inputs overflowing
const control =
  "w-full min-w-0 rounded-sm border bg-surface px-3 py-2.5 text-base sm:text-sm";
const statusStyle: Record<AnnouncementStatus, string> = {
  live: "bg-success/15 text-success",
  scheduled: "bg-warning/15 text-warning",
  ended: "bg-ink/10 text-muted",
  hidden: "bg-ink/10 text-muted",
};
const statusText: Record<AnnouncementStatus, string> = {
  live: "Live now",
  scheduled: "Scheduled",
  ended: "Ended",
  hidden: "Hidden",
};

function AnnouncementSheet({
  editing,
  nextOrder,
  onClose,
}: {
  editing: Announcement | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const router = useRouter();
  const [f, setF] = useState<FormState>({
    type: editing?.type ?? "event",
    title: editing?.title ?? "",
    message: editing?.message ?? "",
    ctaMode: editing?.ctaMode ?? "whatsapp",
    ctaLabel: editing?.ctaLabel ?? "",
    ctaHref: editing?.ctaHref ?? "",
    imageUrl: editing?.imageUrl ?? "",
    eventAt: isoToLocal(editing?.eventAt),
    venue: editing?.venue ?? "",
    priceNote: editing?.priceNote ?? "",
    startsAt: isoToLocal(editing?.startsAt),
    endsAt: isoToLocal(editing?.endsAt),
    showInBar: editing?.showInBar ?? true,
    showOnHome: editing?.showOnHome ?? true,
    isActive: editing?.isActive ?? true,
    displayOrder: String(editing?.displayOrder ?? nextOrder),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setF((s) => ({ ...s, [k]: v }));
  const border = (k: string) => (errors[k] ? "border-error" : "border-line");
  const err = (k: string) =>
    errors[k] && <p className="mt-1 text-sm text-error">{errors[k]}</p>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = announcementInputSchema.safeParse({
      ...f,
      displayOrder: Number(f.displayOrder),
    });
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
      // The server receives the form values as typed (Nigerian time) and converts the dates.
      const res = await saveAnnouncement(editing?.id ?? null, check.data);
      if (res.ok) {
        toast.success(
          editing
            ? `“${check.data.title}” saved`
            : `“${check.data.title}” added`,
        );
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
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          className={cn(
            "sheet-content fixed z-50 flex flex-col bg-main text-ink shadow-xl outline-none",
            "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-2xl border-t border-line",
            "sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:h-dvh sm:max-h-none sm:w-[34rem] sm:max-w-full sm:rounded-none sm:border-l sm:border-t-0",
          )}
        >
          {/* Drag-handle affordance (mobile only) */}
          <div className="flex justify-center pt-2 sm:hidden" aria-hidden>
            <span className="h-1 w-10 rounded-full bg-line" />
          </div>

          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <Dialog.Title className="text-xl font-extrabold tracking-tight">
                {editing ? "Edit banner" : "Add banner"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                Announce an event, tickets or a sale. It can appear in the strip
                at the top of every page and in a “What&rsquo;s on” section on
                the homepage.
              </Dialog.Description>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close"
              className="-mr-2 -mt-1 shrink-0 rounded-sm p-2 hover:bg-alt disabled:opacity-60"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <form
            onSubmit={submit}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Scrollable body */}
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                  What is it?
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(Object.keys(typeMeta) as AnnouncementType[]).map((t) => (
                    <label
                      key={t}
                      title={typeMeta[t].hint}
                      className={cn(
                        "cursor-pointer rounded-sm border px-3 py-2 text-center text-sm font-semibold transition-colors",
                        f.type === t
                          ? "border-accent bg-accent text-white"
                          : "border-line hover:bg-alt",
                      )}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={t}
                        checked={f.type === t}
                        onChange={() => set("type", t)}
                        className="sr-only"
                      />
                      {typeMeta[t].label}
                    </label>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {typeMeta[f.type].hint}
                </p>
              </fieldset>

              <div>
                <label
                  htmlFor="a-title"
                  className="mb-1 block text-sm font-semibold"
                >
                  Headline
                </label>
                <input
                  id="a-title"
                  value={f.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Jollof night this Saturday"
                  className={cn(control, border("title"))}
                />
                {err("title")}
              </div>
              <div>
                <label
                  htmlFor="a-message"
                  className="mb-1 block text-sm font-semibold"
                >
                  Short description (optional)
                </label>
                <textarea
                  id="a-message"
                  rows={2}
                  value={f.message}
                  onChange={(e) => set("message", e.target.value)}
                  className={cn(control, border("message"))}
                />
                {err("message")}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="a-event"
                    className="mb-1 block text-sm font-semibold"
                  >
                    Event date and time{f.type === "event" ? "" : " (optional)"}
                  </label>
                  <input
                    id="a-event"
                    type="datetime-local"
                    value={f.eventAt}
                    onChange={(e) => set("eventAt", e.target.value)}
                    className={cn(control, border("eventAt"))}
                  />
                  {err("eventAt")}
                </div>
                <div>
                  <label
                    htmlFor="a-venue"
                    className="mb-1 block text-sm font-semibold"
                  >
                    Where (optional)
                  </label>
                  <input
                    id="a-venue"
                    value={f.venue}
                    onChange={(e) => set("venue", e.target.value)}
                    placeholder="Leave blank for our restaurant"
                    className={cn(control, border("venue"))}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="a-price"
                  className="mb-1 block text-sm font-semibold"
                >
                  Price or offer note (optional)
                </label>
                <input
                  id="a-price"
                  value={f.priceNote}
                  onChange={(e) => set("priceNote", e.target.value)}
                  placeholder="₦5,000 per ticket, or 20% off all rice"
                  className={cn(control, border("priceNote"))}
                />
                {err("priceNote")}
              </div>

              <fieldset className="min-w-0 space-y-3 rounded-sm border border-line p-4">
                <legend className="px-1 text-sm font-semibold">Button</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="a-mode"
                      className="mb-1 block text-sm font-semibold"
                    >
                      Where does it go?
                    </label>
                    <select
                      id="a-mode"
                      value={f.ctaMode}
                      onChange={(e) =>
                        set("ctaMode", e.target.value as AnnouncementCtaMode)
                      }
                      className={cn(control, "border-line")}
                    >
                      <option value="whatsapp">
                        Opens WhatsApp with a message
                      </option>
                      <option value="link">A page or link</option>
                      <option value="none">No button</option>
                    </select>
                  </div>
                  {f.ctaMode !== "none" && (
                    <div>
                      <label
                        htmlFor="a-label"
                        className="mb-1 block text-sm font-semibold"
                      >
                        Button text
                      </label>
                      <input
                        id="a-label"
                        value={f.ctaLabel}
                        onChange={(e) => set("ctaLabel", e.target.value)}
                        placeholder={
                          f.type === "tickets" ? "Get tickets" : "Learn more"
                        }
                        className={cn(control, border("ctaLabel"))}
                      />
                      {err("ctaLabel")}
                    </div>
                  )}
                </div>
                {f.ctaMode === "link" && (
                  <div>
                    <label
                      htmlFor="a-href"
                      className="mb-1 block text-sm font-semibold"
                    >
                      Link
                    </label>
                    <input
                      id="a-href"
                      value={f.ctaHref}
                      onChange={(e) => set("ctaHref", e.target.value)}
                      placeholder="/menu or https://…"
                      className={cn(control, border("ctaHref"))}
                    />
                    {err("ctaHref")}
                  </div>
                )}
                {f.ctaMode === "whatsapp" && (
                  <p className="text-xs text-muted">
                    Uses the WhatsApp number in Business settings. Customers get
                    a ready-written message about this banner.
                  </p>
                )}
              </fieldset>

              <div>
                <p className="mb-2 text-sm font-semibold">
                  Picture (optional, shown on the homepage)
                </p>
                <ImageUpload
                  folder="announcements"
                  inputId="announcement-image"
                  value={f.imageUrl}
                  alt={f.title || "Banner"}
                  onChange={(u) => set("imageUrl", u)}
                />
                {err("imageUrl")}
              </div>

              <fieldset className="min-w-0 space-y-3 rounded-sm border border-line p-4">
                <legend className="px-1 text-sm font-semibold">
                  Where and when
                </legend>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={f.showInBar}
                    onChange={(e) => set("showInBar", e.target.checked)}
                    className="size-4 shrink-0"
                  />{" "}
                  Show in the strip at the top of every page
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={f.showOnHome}
                    onChange={(e) => set("showOnHome", e.target.checked)}
                    className="size-4 shrink-0"
                  />{" "}
                  Show in “What&rsquo;s on” on the homepage
                </label>
                {err("showInBar")}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="a-start"
                      className="mb-1 block text-sm font-semibold"
                    >
                      Show from (optional)
                    </label>
                    <input
                      id="a-start"
                      type="datetime-local"
                      value={f.startsAt}
                      onChange={(e) => set("startsAt", e.target.value)}
                      className={cn(control, border("startsAt"))}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="a-end"
                      className="mb-1 block text-sm font-semibold"
                    >
                      Hide after (optional)
                    </label>
                    <input
                      id="a-end"
                      type="datetime-local"
                      value={f.endsAt}
                      onChange={(e) => set("endsAt", e.target.value)}
                      className={cn(control, border("endsAt"))}
                    />
                    {err("endsAt")}
                  </div>
                </div>
                <p className="text-xs text-muted">
                  Times are Nigerian time. If you leave “Hide after” empty, an
                  event hides itself 12 hours after it starts.
                </p>
              </fieldset>

              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 min-[420px]:items-end">
                <label className="flex items-center gap-2 py-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={f.isActive}
                    onChange={(e) => set("isActive", e.target.checked)}
                    className="size-4 shrink-0"
                  />{" "}
                  Switched on
                </label>
                <div>
                  <label
                    htmlFor="a-order"
                    className="mb-1 block text-sm font-semibold"
                  >
                    Display order
                  </label>
                  <input
                    id="a-order"
                    inputMode="numeric"
                    value={f.displayOrder}
                    onChange={(e) => set("displayOrder", e.target.value)}
                    className={cn(control, border("displayOrder"))}
                  />
                  {err("displayOrder")}
                </div>
              </div>
            </div>

            {/* Sticky footer */}
            <div className="flex gap-3 border-t border-line bg-main px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="flex-1 rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt sm:flex-none"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-inverse hover:text-on-inverse disabled:opacity-60 sm:flex-none"
              >
                {saving ? "Saving…" : "Save banner"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AnnouncementsManager({
  items,
  now,
}: {
  items: Announcement[];
  now: number;
}) {
  const router = useRouter();
  const [sheet, setSheet] = useState<{ editing: Announcement | null } | null>(
    null,
  );
  const [toDelete, setToDelete] = useState<Announcement | null>(null);
  const [pending, startTransition] = useTransition();
  const nextOrder = items.reduce((m, i) => Math.max(m, i.displayOrder + 1), 0);

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    startTransition(async () => {
      try {
        const res = await deleteAnnouncement(target.id);
        if (res.ok) {
          toast.success(`“${target.title}” deleted`);
          router.refresh();
        } else toast.error(res.error);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
      setToDelete(null);
    });
  }

  function toggle(a: Announcement) {
    startTransition(async () => {
      try {
        const res = await setAnnouncementActive(a.id, !a.isActive);
        if (res.ok) {
          toast.success(
            a.isActive ? `“${a.title}” hidden` : `“${a.title}” is on`,
          );
          router.refresh();
        } else toast.error(res.error);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setSheet({ editing: null })}
          className="flex w-full items-center justify-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-inverse hover:text-on-inverse sm:w-auto"
        >
          <Plus className="size-4" aria-hidden /> Add banner
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-md border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">No banners yet</p>
          <p className="mt-1 text-muted">
            Add one to announce an event, tickets or a sale. Nothing appears on
            the website until you do.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((a) => {
            const status = statusOf(a, now);
            return (
              <li
                key={a.id}
                className={cn(
                  "flex flex-col gap-3 rounded-sm border border-line bg-surface p-5",
                  (status === "hidden" || status === "ended") && "opacity-70",
                )}
              >
                <div className="flex items-start gap-3">
                  {a.imageUrl && (
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-sm">
                      <Image
                        src={a.imageUrl}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-accent px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-white">
                        {typeMeta[a.type].label}
                      </span>
                      <span
                        className={cn(
                          "rounded-sm px-2 py-0.5 text-xs font-semibold",
                          statusStyle[status],
                        )}
                      >
                        {statusText[status]}
                      </span>
                    </div>
                    <p className="mt-2 font-semibold leading-snug">{a.title}</p>
                  </div>
                </div>
                {a.message && (
                  <p className="line-clamp-2 text-sm text-muted">{a.message}</p>
                )}
                <ul className="space-y-1 text-sm text-muted">
                  {a.eventAt && (
                    <li className="flex items-center gap-2">
                      <CalendarDays className="size-4 shrink-0" aria-hidden />
                      {formatEventDate(a.eventAt)}
                    </li>
                  )}
                  {a.venue && (
                    <li className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0" aria-hidden />
                      {a.venue}
                    </li>
                  )}
                  {a.priceNote && (
                    <li className="flex items-center gap-2">
                      <Tag className="size-4 shrink-0" aria-hidden />
                      {a.priceNote}
                    </li>
                  )}
                  {(a.startsAt || a.endsAt) && (
                    <li>
                      {a.startsAt ? `From ${formatEventDate(a.startsAt)}` : ""}
                      {a.startsAt && a.endsAt ? " · " : ""}
                      {a.endsAt ? `Until ${formatEventDate(a.endsAt)}` : ""}
                    </li>
                  )}
                </ul>
                <p className="text-xs text-muted">
                  Shown in:{" "}
                  {[a.showInBar && "top strip", a.showOnHome && "homepage"]
                    .filter(Boolean)
                    .join(" and ") || "nowhere"}
                </p>
                <div className="mt-auto flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSheet({ editing: a })}
                    aria-label={`Edit ${a.title}`}
                    className="rounded-sm p-2 hover:bg-alt"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(a)}
                    disabled={pending}
                    aria-label={
                      a.isActive ? `Hide ${a.title}` : `Show ${a.title}`
                    }
                    title={
                      a.isActive
                        ? "Hide from the website"
                        : "Show on the website"
                    }
                    className="rounded-sm p-2 hover:bg-alt disabled:opacity-50"
                  >
                    {a.isActive ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(a)}
                    aria-label={`Delete ${a.title}`}
                    className="rounded-sm p-2 text-error hover:bg-alt"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {sheet && (
        <AnnouncementSheet
          key={sheet.editing?.id ?? "new"}
          editing={sheet.editing}
          nextOrder={nextOrder}
          onClose={() => setSheet(null)}
        />
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this banner?"
        description="It is removed from the website permanently. To keep it for later, use the eye button to hide it instead."
        confirmLabel="Delete banner"
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
