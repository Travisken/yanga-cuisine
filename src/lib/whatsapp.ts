export interface OrderLine {
  name: string;
  quantity: number;
  variation?: string;
}

export function buildOrderMessage(lines: OrderLine[], notes?: string): string {
  const items = lines
    .map((l) => `- ${l.name}${l.variation ? ` (${l.variation})` : ""} × ${l.quantity}`)
    .join("\n");
  const note = notes?.trim() ? `\n\nNote: ${notes.trim()}` : "";
  return `Hello Yanga Cuisine, I would like to order:\n\n${items}${note}\n\nPlease confirm availability and delivery details.`;
}

/** Returns null when no valid number is configured, so callers can disable the action. */
export function buildWhatsAppUrl(number: string, message: string): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
