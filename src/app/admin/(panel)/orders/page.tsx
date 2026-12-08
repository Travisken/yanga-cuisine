import type { Metadata } from "next";
import { EnquiriesInbox } from "@/components/admin/enquiries-inbox";
import { requireAdmin } from "@/lib/auth/session";
import { listMessages, listOrders } from "@/services/admin-orders";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Orders & enquiries" };

export default async function OrdersPage() {
  await requireAdmin("orders.manage");
  const [orders, messages] = await Promise.all([listOrders(), listMessages()]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader title="Orders &amp; enquiries" description="Requests from the menu and messages from the Contact form. An enquiry is not an order until you confirm it with the customer." />
      <EnquiriesInbox orders={orders} messages={messages} />
    </div>
  );
}
