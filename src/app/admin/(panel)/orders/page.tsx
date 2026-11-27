import type { Metadata } from "next";
import { EnquiriesInbox } from "@/components/admin/enquiries-inbox";
import { requireAdmin } from "@/lib/auth/session";
import { listMessages, listOrders } from "@/services/admin-orders";

export const metadata: Metadata = { title: "Orders & enquiries" };

export default async function OrdersPage() {
  await requireAdmin("orders.manage");
  const [orders, messages] = await Promise.all([listOrders(), listMessages()]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orders &amp; enquiries</h1>
        <p className="mt-1 text-muted">Requests from the menu and messages from the Contact form. An enquiry is not an order until you confirm it with the customer.</p>
      </div>
      <EnquiriesInbox orders={orders} messages={messages} />
    </div>
  );
}
