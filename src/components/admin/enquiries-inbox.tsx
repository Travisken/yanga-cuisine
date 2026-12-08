"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { format } from "date-fns";
import { Search, X } from "lucide-react";
import { toast } from "sonner";
import { setMessageStatus, updateOrder } from "@/actions/enquiries";
import { ORDER_STATUSES, orderStatusLabel, type OrderStatus } from "@/lib/validations/orders";
import type { AdminMessage, AdminOrder } from "@/services/admin-orders";
import { formatNaira, cn } from "@/lib/utils";

const PAGE_SIZE = 15;
const field = "rounded-sm border border-line bg-surface px-3 py-2.5 text-sm";

const statusTone: Record<OrderStatus, string> = {
  new: "bg-accent text-white",
  contacted: "bg-warning/30",
  confirmed: "bg-success/25",
  preparing: "bg-warning/30",
  completed: "bg-success/25",
  cancelled: "bg-alt text-muted",
};

const when = (iso: string | null) => (iso ? format(new Date(iso), "d MMM yyyy, h:mm a") : "—");
const orderTotal = (o: AdminOrder) =>
  o.items.some((i) => i.unitPrice === null) ? null : o.items.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.quantity, 0);
const summary = (o: AdminOrder) => o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ");

function OrderPanel({ order, onClose }: { order: AdminOrder; onClose: () => void }) {
  const router = useRouter();
  const [v, setV] = useState({
    status: order.status,
    internalNotes: order.internalNotes,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const total = orderTotal(order);

  async function save() {
    setSaving(true);
    setErrors({});
    try {
      const res = await updateOrder(order.id, v);
      if (res.ok) {
        toast.success("Enquiry updated");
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
        <Dialog.Content className="drawer-right bg-main text-ink fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col !min-h-0 border-l border-line shadow-xl">
          <div className="flex items-start justify-between gap-3 border-b border-line p-5">
            <div>
              <Dialog.Title className="text-xl font-bold">Order enquiry</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                <span suppressHydrationWarning>{when(order.createdAt)}</span> · A request, not a confirmed order.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className="rounded-sm p-2 hover:bg-alt"><X className="size-5" /></Dialog.Close>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <section aria-labelledby="items-h">
              <h3 id="items-h" className="mb-2 font-semibold">Requested items</h3>
              <ul className="divide-y divide-line rounded-sm border border-line bg-surface">
                {order.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between gap-3 px-3 py-2.5 text-sm">
                    <span>{i.name} × {i.quantity}</span>
                    <span className="text-muted">{i.unitPrice !== null ? formatNaira(i.unitPrice * i.quantity) : "Price to confirm"}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-right text-sm font-semibold">Total at enquiry time: {total !== null ? formatNaira(total) : "To be confirmed"}</p>
              {order.notes && <p className="mt-3 rounded-sm bg-alt p-3 text-sm"><span className="font-semibold">Customer note: </span>{order.notes}</p>}
            </section>

            <section className="space-y-4" aria-labelledby="cust-h">
              <h3 id="cust-h" className="font-semibold">Customer details</h3>
              {(
                [
                  ["customerName", "Name"],
                  ["customerPhone", "Phone"],
                  ["deliveryAddress", "Delivery address"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label htmlFor={`o-${key}`} className="mb-1 block text-sm font-medium">{label}</label>
                  <input id={`o-${key}`} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} className={cn(field, "w-full", errors[key] && "border-error")} />
                  {errors[key] && <p className="mt-1 text-sm text-error">{errors[key]}</p>}
                </div>
              ))}
              <p className="text-xs text-muted">Customers are not asked for these yet. Add them here after you speak on WhatsApp.</p>
            </section>

            <section className="space-y-4" aria-labelledby="stat-h">
              <h3 id="stat-h" className="font-semibold">Status and notes</h3>
              <div>
                <label htmlFor="o-status" className="mb-1 block text-sm font-medium">Status</label>
                <select id="o-status" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value as OrderStatus })} className={cn(field, "w-full")}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{orderStatusLabel[s]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="o-notes" className="mb-1 block text-sm font-medium">Internal notes</label>
                <textarea id="o-notes" rows={4} value={v.internalNotes} onChange={(e) => setV({ ...v, internalNotes: e.target.value })} className={cn(field, "w-full", errors.internalNotes && "border-error")} placeholder="Only staff see this" />
                {errors.internalNotes && <p className="mt-1 text-sm text-error">{errors.internalNotes}</p>}
              </div>
            </section>
          </div>

          <div className="flex justify-end gap-3 border-t border-line p-4">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt">Cancel</button>
            <button type="button" onClick={save} disabled={saving} className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MessagePanel({ message, onClose }: { message: AdminMessage; onClose: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const next = message.status === "new" ? "handled" : "new";

  async function toggle() {
    setBusy(true);
    try {
      const res = await setMessageStatus(message.id, next);
      if (res.ok) {
        toast.success(next === "handled" ? "Marked as handled" : "Marked as new");
        router.refresh();
        onClose();
      } else toast.error(res.error);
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
        <Dialog.Content className="dialog-content bg-main text-ink fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(94vw,34rem)] -translate-x-1/2 -translate-y-1/2 !min-h-0 overflow-y-auto rounded-sm border border-line p-6 shadow-xl">
          <Dialog.Title className="text-xl font-bold">{message.subject}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">
            From {message.name} · {message.contact} · <span suppressHydrationWarning>{when(message.createdAt)}</span>
          </Dialog.Description>
          <p className="mt-5 whitespace-pre-wrap rounded-sm bg-alt p-4 text-sm">{message.message}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={busy} className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:bg-alt">Close</button>
            <button type="button" onClick={toggle} disabled={busy} className="rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60">
              {message.status === "new" ? "Mark as handled" : "Mark as new"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function EnquiriesInbox({ orders, messages }: { orders: AdminOrder[]; messages: AdminMessage[] }) {
  const [tab, setTab] = useState<"orders" | "messages">("orders");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [openOrder, setOpenOrder] = useState<AdminOrder | null>(null);
  const [openMessage, setOpenMessage] = useState<AdminMessage | null>(null);

  const inRange = (iso: string | null) => {
    if (!from && !to) return true;
    if (!iso) return false;
    const t = new Date(iso).getTime();
    if (from && t < new Date(`${from}T00:00:00`).getTime()) return false;
    if (to && t > new Date(`${to}T23:59:59`).getTime()) return false;
    return true;
  };

  const q = query.trim().toLowerCase();
  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          (status === "all" || o.status === status) &&
          inRange(o.createdAt) &&
          (!q || `${o.customerName} ${o.customerPhone} ${summary(o)} ${o.id}`.toLowerCase().includes(q)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orders, status, from, to, q],
  );
  const filteredMessages = useMemo(
    () =>
      messages.filter(
        (m) =>
          (status === "all" || m.status === status) &&
          inRange(m.createdAt) &&
          (!q || `${m.name} ${m.contact} ${m.subject} ${m.message}`.toLowerCase().includes(q)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [messages, status, from, to, q],
  );

  const list = tab === "orders" ? filteredOrders : filteredMessages;
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const slice = <T,>(items: T[]) => items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const newOrders = orders.filter((o) => o.status === "new").length;
  const newMessages = messages.filter((m) => m.status === "new").length;

  function switchTab(next: "orders" | "messages") {
    setTab(next);
    setStatus("all");
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Enquiry type" className="flex gap-2">
        {(
          [
            ["orders", "Order enquiries", newOrders],
            ["messages", "Messages", newMessages],
          ] as const
        ).map(([key, label, count]) => (
          <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => switchTab(key)} className={cn("rounded-sm border px-4 py-2 text-sm font-semibold", tab === key ? "border-ink bg-ink text-main" : "border-line hover:bg-alt")}>
            {label}
            {count > 0 && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-white">{count} new</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Search enquiries" placeholder="Search name, phone or item" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className={cn(field, "w-full pl-9")} />
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={field}>
          <option value="all">All statuses</option>
          {tab === "orders"
            ? ORDER_STATUSES.map((s) => <option key={s} value={s}>{orderStatusLabel[s]}</option>)
            : (<><option value="new">New</option><option value="handled">Handled</option></>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted">From <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={field} /></label>
        <label className="flex items-center gap-2 text-sm text-muted">To <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={field} /></label>
      </div>

      {(tab === "orders" ? orders.length : messages.length) === 0 ? (
        <div className="rounded-sm border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">{tab === "orders" ? "No order enquiries yet" : "No messages yet"}</p>
          <p className="mt-1 text-muted">{tab === "orders" ? "They appear here when customers tap Order on WhatsApp from the menu." : "They appear here when someone uses the Contact form."}</p>
        </div>
      ) : list.length === 0 ? (
        <p className="rounded-sm border border-line bg-surface p-10 text-center text-muted">Nothing matches these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-sm border border-line bg-surface">
          {tab === "orders" ? (
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-4 py-3 font-semibold">Items</th><th className="px-4 py-3 font-semibold">Customer</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Received</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {slice(filteredOrders).map((o) => (
                  <tr key={o.id} className="cursor-pointer hover:bg-alt/60">
                    <td className="px-4 py-3"><button type="button" onClick={() => setOpenOrder(o)} className="text-left font-semibold hover:underline">{summary(o)}</button></td>
                    <td className="px-4 py-3 text-muted">{o.customerName || o.customerPhone || "Not provided"}</td>
                    <td className="px-4 py-3"><span className={cn("rounded-sm px-2 py-0.5 text-xs font-semibold", statusTone[o.status])}>{orderStatusLabel[o.status]}</span></td>
                    <td className="px-4 py-3 text-muted" suppressHydrationWarning>{when(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-4 py-3 font-semibold">Subject</th><th className="px-4 py-3 font-semibold">From</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Received</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {slice(filteredMessages).map((m) => (
                  <tr key={m.id} className="cursor-pointer hover:bg-alt/60">
                    <td className="px-4 py-3"><button type="button" onClick={() => setOpenMessage(m)} className="text-left font-semibold hover:underline">{m.subject}</button></td>
                    <td className="px-4 py-3 text-muted">{m.name}</td>
                    <td className="px-4 py-3"><span className={cn("rounded-sm px-2 py-0.5 text-xs font-semibold", m.status === "new" ? "bg-accent text-white" : "bg-alt text-muted")}>{m.status === "new" ? "New" : "Handled"}</span></td>
                    <td className="px-4 py-3 text-muted" suppressHydrationWarning>{when(m.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Page {current} of {pages} · {list.length} results</span>
          <div className="flex gap-2">
            <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Previous</button>
            <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      {openOrder && <OrderPanel key={openOrder.id} order={openOrder} onClose={() => setOpenOrder(null)} />}
      {openMessage && <MessagePanel key={openMessage.id} message={openMessage} onClose={() => setOpenMessage(null)} />}
    </div>
  );
}
