"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Minus, Plus, X } from "lucide-react";
import type { Product } from "@/types";
import { ImagePlaceholder } from "@/components/products/image-placeholder";
import { availabilityLabel, canOrder, isOrderable, priceLabel } from "@/lib/product";
import { submitOrderEnquiry } from "@/actions/orders";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn, formatNaira } from "@/lib/utils";

const MAX_QTY = 20;

interface ProductModalProps {
  product: Product | null;
  whatsappNumber: string;
  onClose: () => void;
}

export function ProductModal({ product, whatsappNumber, onClose }: ProductModalProps) {
  return (
    <Dialog.Root open={product !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content className="dialog-content fixed inset-0 z-50 flex flex-col overflow-hidden border border-paper-edge bg-paper text-on-paper md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[88vh] md:w-[min(92vw,56rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-sm">
          {product && <ModalBody key={product.id} product={product} whatsappNumber={whatsappNumber} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ModalBody({ product, whatsappNumber }: { product: Product; whatsappNumber: string }) {
  const variations = product.variations ?? [];
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [variationName, setVariationName] = useState(
    () => variations.find((v) => isOrderable(v.availability))?.name ?? "",
  );
  const selected = variations.find((v) => v.name === variationName);
  const status = availabilityLabel[product.availability];

  const unitPrice = variations.length ? (selected?.price ?? null) : product.price;
  const orderable = canOrder(product) && (variations.length === 0 || (selected !== undefined && isOrderable(selected.availability)));
  const href = orderable
    ? buildWhatsAppUrl(
        whatsappNumber,
        buildOrderMessage([{ name: product.name, quantity, variation: selected?.name }], notes),
      )
    : null;
  const total = unitPrice !== null ? unitPrice * quantity : null;

  // Best effort: WhatsApp opens regardless, the record only helps staff track enquiries.
  function recordEnquiry() {
    submitOrderEnquiry({
      productId: product.id,
      quantity,
      variation: selected?.name,
      notes: notes.trim() || undefined,
    })
      .then((res) => {
        if (!res.ok && res.error !== "not_configured") console.warn("Enquiry not saved:", res.error);
      })
      .catch((err) => console.warn("Enquiry not saved", err));
  }

  let blockedReason = "";
  if (!isOrderable(product.availability)) blockedReason = `This item is ${status.text.toLowerCase()} right now.`;
  else if (variations.length && !selected) blockedReason = "Choose an option to order.";
  else if (!orderable) blockedReason = "This option is not available right now.";
  else if (unitPrice === null) blockedReason = "Ask us for the price on WhatsApp once ordering is open.";
  else if (!href) blockedReason = "Ordering opens once the WhatsApp number is set.";

  return (
    <>
      <Dialog.Close
        aria-label="Close"
        className="absolute right-3 top-3 z-10 rounded-full bg-main/80 p-2 text-ink hover:bg-main"
      >
        <X className="size-5" />
      </Dialog.Close>

      <div className="flex-1 overflow-y-auto md:grid md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[28rem]">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.imageAlt ?? product.name} fill sizes="(min-width:768px) 28rem, 100vw" className="object-cover" />
          ) : (
            <ImagePlaceholder label={product.name} className="absolute inset-0" />
          )}
        </div>

        <div className="space-y-5 p-5 md:p-8">
          <div>
            <Dialog.Title className="text-3xl font-extrabold leading-tight tracking-tight">{product.name}</Dialog.Title>
            <p className="mt-2 text-2xl font-extrabold text-brand">
              {selected ? formatNaira(selected.price) : priceLabel(product)}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <span className={cn("size-2 rounded-full", status.tone)} aria-hidden />
              {status.text}
              {product.isBestSeller && <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-white">Best seller</span>}
            </p>
          </div>

          <Dialog.Description className="text-sm opacity-80">
            {product.description ?? product.shortDescription ?? "Full description coming soon. Ask us on WhatsApp if you want to know what is in it."}
          </Dialog.Description>

          {product.unverified && (
            <p className="rounded-sm border border-on-paper/20 px-3 py-2 text-xs">
              Price and availability are being confirmed. We will verify them with you when you order.
            </p>
          )}

          {variations.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-semibold">Choose an option</legend>
              <div className="space-y-2">
                {variations.map((v) => {
                  const ok = isOrderable(v.availability);
                  return (
                    <label
                      key={v.name}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-sm border p-3 text-sm",
                        variationName === v.name ? "border-brand bg-white" : "border-on-paper/25",
                        !ok && "cursor-not-allowed opacity-50",
                      )}
                    >
                      <input
                        type="radio"
                        name="variation"
                        value={v.name}
                        checked={variationName === v.name}
                        disabled={!ok}
                        onChange={() => setVariationName(v.name)}
                        className="accent-[var(--brand-primary)]"
                      />
                      <span className="flex-1">
                        <span className="font-semibold">{v.name}</span>
                        {v.description && <span className="block text-xs opacity-70">{v.description}</span>}
                        {!ok && <span className="block text-xs">Not available</span>}
                      </span>
                      <span className="font-bold">{formatNaira(v.price)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="flex items-center justify-between">
            <span className="font-semibold" id="qty-label">Quantity</span>
            <div role="group" aria-labelledby="qty-label" className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => q - 1)}
                className="rounded-sm border border-on-paper/30 p-2 disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-6 text-center font-bold" aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= MAX_QTY}
                onClick={() => setQuantity((q) => q + 1)}
                className="rounded-sm border border-on-paper/30 p-2 disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="order-notes" className="mb-1 block font-semibold">Notes</label>
            <textarea
              id="order-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value.slice(0, 300))}
              rows={3}
              placeholder="Spice level, extras, delivery area"
              className="w-full rounded-sm border border-on-paper/30 bg-white p-3 text-sm focus-visible:outline-brand"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-on-paper/15 bg-paper p-4 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs opacity-70">Total</p>
            <p className="text-xl font-extrabold">{total !== null ? formatNaira(total) : "To be confirmed"}</p>
          </div>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={recordEnquiry}
              className="rounded-sm bg-brand px-6 py-3.5 font-semibold text-on-brand transition-colors hover:bg-accent"
            >
              Order on WhatsApp
            </a>
          ) : (
            <button type="button" disabled className="rounded-sm bg-brand/30 px-6 py-3.5 font-semibold text-on-paper/60">
              Order on WhatsApp
            </button>
          )}
        </div>
        <p className="mt-2 text-xs opacity-70">
          {blockedReason || "This sends an enquiry. Your order is only accepted once we confirm it on WhatsApp."}
        </p>
      </div>
    </>
  );
}
