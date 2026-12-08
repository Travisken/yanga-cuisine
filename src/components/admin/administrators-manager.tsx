"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { changeAdminRole, inviteAdmin, removeAdmin, setAdminActive, type AdminActionResult } from "@/actions/administrators";
import { ROLES, roleLabel, type Role } from "@/lib/permissions";
import { inviteSchema } from "@/lib/validations/administrators";
import type { AdminRecord } from "@/services/admin-users";
import { cn } from "@/lib/utils";

const field = "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm";

function InviteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [v, setV] = useState<{ email: string; displayName: string; role: Role }>({ email: "", displayName: "", role: "EDITOR" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const check = inviteSchema.safeParse(v);
    if (!check.success) {
      const next: Record<string, string> = {};
      for (const i of check.error.issues) next[i.path.join(".")] ??= i.message;
      setErrors(next);
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const res = await inviteAdmin(check.data);
      if (res.ok && res.resetLink) {
        setLink(res.resetLink);
        router.refresh();
      } else if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(o) => !o && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content className="dialog-content bg-main text-ink fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[min(94vw,30rem)] -translate-x-1/2 -translate-y-1/2 !min-h-0 overflow-y-auto rounded-sm border border-line p-6 shadow-xl">
          <Dialog.Title className="text-xl font-bold">{link ? "Administrator created" : "Invite administrator"}</Dialog.Title>
          {link ? (
            <div className="mt-4 space-y-4">
              <Dialog.Description className="text-sm text-muted">
                Send this link to {v.displayName} privately (for example on WhatsApp). They open it to set a password, then sign in at /admin/login. It is shown only once.
              </Dialog.Description>
              <textarea readOnly value={link} rows={4} onFocus={(e) => e.currentTarget.select()} className={cn(field, "break-all text-xs")} aria-label="Password setup link" />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => navigator.clipboard.writeText(link).then(() => toast.success("Link copied"), () => toast.error("Copy failed. Select the text and copy it."))} className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt">Copy link</button>
                <button type="button" onClick={onClose} className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">Done</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-4 space-y-4">
              <Dialog.Description className="text-sm text-muted">They can sign in as soon as they set a password.</Dialog.Description>
              <div>
                <label htmlFor="inv-name" className="mb-1 block text-sm font-semibold">Name</label>
                <input id="inv-name" value={v.displayName} onChange={(e) => setV({ ...v, displayName: e.target.value })} className={cn(field, errors.displayName && "border-error")} />
                {errors.displayName && <p className="mt-1 text-sm text-error">{errors.displayName}</p>}
              </div>
              <div>
                <label htmlFor="inv-email" className="mb-1 block text-sm font-semibold">Email</label>
                <input id="inv-email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} className={cn(field, errors.email && "border-error")} />
                {errors.email && <p className="mt-1 text-sm text-error">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="inv-role" className="mb-1 block text-sm font-semibold">Role</label>
                <select id="inv-role" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as Role })} className={field}>
                  {ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
                </select>
                <p className="mt-1 text-xs text-muted">Editor: menu and content. Order manager: enquiries only. Admin: content, enquiries and settings. Super admin: everything, including administrators.</p>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={onClose} disabled={busy} className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt">Cancel</button>
                <button type="submit" disabled={busy} className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">{busy ? "Creating…" : "Create administrator"}</button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AdministratorsManager({ admins, currentUid }: { admins: AdminRecord[]; currentUid: string }) {
  const router = useRouter();
  const [invite, setInvite] = useState(false);
  const [confirm, setConfirm] = useState<{ admin: AdminRecord; kind: "disable" | "remove" } | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<AdminActionResult>, success: string, after?: () => void) {
    startTransition(async () => {
      try {
        const res = await action();
        if (res.ok) {
          toast.success(success);
          router.refresh();
        } else toast.error(res.error);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
      after?.();
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setInvite(true)} className="flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">
          <Plus className="size-4" aria-hidden /> Invite administrator
        </button>
      </div>

      <div className="overflow-x-auto rounded-sm border border-line bg-surface">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-3 font-semibold">Name</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {admins.map((a) => {
              const self = a.uid === currentUid;
              return (
                <tr key={a.uid} className={a.isActive ? "" : "opacity-60"}>
                  <td className="px-4 py-3"><p className="font-semibold">{a.displayName}{self && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</p><p className="text-xs text-muted">{a.email}</p></td>
                  <td className="px-4 py-3">
                    <select aria-label={`Role for ${a.displayName}`} value={a.role} disabled={self || pending} onChange={(e) => run(() => changeAdminRole(a.uid, e.target.value), "Role updated. They will need to sign in again.")} className="rounded-sm border border-line bg-surface px-2 py-1.5 text-sm disabled:opacity-60">
                      {ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3"><span className="rounded-sm bg-alt px-2 py-0.5 text-xs">{a.isActive ? "Active" : "Disabled"}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {a.isActive ? (
                        <button type="button" disabled={self || pending} onClick={() => setConfirm({ admin: a, kind: "disable" })} className="rounded-sm px-3 py-2 text-sm font-medium hover:bg-alt disabled:opacity-40">Disable</button>
                      ) : (
                        <button type="button" disabled={pending} onClick={() => run(() => setAdminActive(a.uid, true), "Access restored")} className="rounded-sm px-3 py-2 text-sm font-medium hover:bg-alt disabled:opacity-40">Enable</button>
                      )}
                      <button type="button" disabled={self || pending} onClick={() => setConfirm({ admin: a, kind: "remove" })} className="rounded-sm px-3 py-2 text-sm font-medium text-error hover:bg-alt disabled:opacity-40">Remove</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {invite && <InviteDialog onClose={() => setInvite(false)} />}

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === "remove" ? `Remove ${confirm.admin.displayName}?` : `Disable ${confirm?.admin.displayName ?? ""}?`}
        description={confirm?.kind === "remove" ? "They lose admin access immediately and their administrator record is deleted. Their sign-in account is kept." : "They are signed out and cannot sign in until you enable them again."}
        confirmLabel={confirm?.kind === "remove" ? "Remove" : "Disable"}
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const c = confirm;
          if (!c) return;
          run(() => (c.kind === "remove" ? removeAdmin(c.admin.uid) : setAdminActive(c.admin.uid, false)), c.kind === "remove" ? "Administrator removed" : "Access disabled", () => setConfirm(null));
        }}
      />
    </div>
  );
}
