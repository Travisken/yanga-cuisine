import { z } from "zod";

export const ORDER_STATUSES = ["new", "contacted", "confirmed", "preparing", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orderStatusLabel: Record<OrderStatus, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  preparing: "Preparing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  internalNotes: z.string().trim().max(1000, "Keep notes under 1000 characters"),
  customerName: z.string().trim().max(80),
  customerPhone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[\d\s-]{7,20}$/.test(v), "Enter a valid phone number"),
  deliveryAddress: z.string().trim().max(200),
});
export type OrderUpdateInput = z.infer<typeof orderUpdateSchema>;

export const MESSAGE_STATUSES = ["new", "handled"] as const;
export const messageStatusSchema = z.enum(MESSAGE_STATUSES);
