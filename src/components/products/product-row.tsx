import Image from "next/image";
import type { Product } from "@/types";
import { availabilityLabel, canOrder, isOrderable, priceLabel } from "@/lib/product";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ImagePlaceholder } from "./image-placeholder";

interface ProductRowProps {
  product: Product;
  whatsappNumber: string;
  onViewDetails: (product: Product) => void;
}

/** Compact list layout for scanning many dishes quickly. Same rules as the card: unavailable items cannot be ordered. */
export function ProductRow({ product, whatsappNumber, onViewDetails }: ProductRowProps) {
  const status = availabilityLabel[product.availability];
  const hasOptions = Boolean(product.variations?.length);
  const orderable = canOrder(product);
  const href =
    orderable && !hasOptions
      ? buildWhatsAppUrl(whatsappNumber, buildOrderMessage([{ name: product.name, quantity: 1 }]))
      : null;

  const small = "rounded-sm px-4 py-2 text-sm font-semibold transition-colors";

  return (
    <article
      className={cn(
        "grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-x-6",
        !isOrderable(product.availability) && "opacity-70",
      )}
    >
      <button
        type="button"
        onClick={() => onViewDetails(product)}
        aria-label={`View details for ${product.name}`}
        className="relative size-[4.5rem] overflow-hidden rounded-sm sm:size-24"
      >
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt="" fill sizes="96px" className="object-cover" />
        ) : (
          <ImagePlaceholder label={product.name} className="size-full [&>span]:hidden" />
        )}
      </button>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-lg font-semibold leading-tight">
            <button type="button" onClick={() => onViewDetails(product)} className="text-left hover:text-accent-text">
              {product.name}
            </button>
          </h3>
          {product.isBestSeller && (
            <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-white">Best seller</span>
          )}
        </div>
        {(product.shortDescription ?? product.description) && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{product.shortDescription ?? product.description}</p>
        )}
        <p className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span className={cn("size-2 rounded-full", status.tone)} aria-hidden />
          {status.text}
        </p>
      </div>

      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center sm:gap-3">
        <p className="text-xl font-extrabold text-accent-text">{priceLabel(product)}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => onViewDetails(product)} className={cn(small, "border border-ink/40 hover:bg-inverse hover:text-on-inverse")}>
            Details
          </button>
          {hasOptions && orderable ? (
            <button type="button" onClick={() => onViewDetails(product)} className={cn(small, "bg-accent text-white hover:bg-inverse hover:text-on-inverse")}>
              Choose
            </button>
          ) : href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn(small, "bg-accent text-white hover:bg-inverse hover:text-on-inverse")}>
              Order
            </a>
          ) : (
            <button
              type="button"
              disabled
              title={orderable ? "WhatsApp number not set yet" : "Not available to order"}
              className={cn(small, "bg-accent/30 text-ink/60")}
            >
              Order
            </button>
          )}
        </div>
      </div>
    </article>
  );
}