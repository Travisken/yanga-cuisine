import Image from "next/image";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import Link from "next/link";
import { availabilityLabel, canOrder as canOrderProduct, isOrderable, priceLabel } from "@/lib/product";
import { ImagePlaceholder } from "./image-placeholder";

interface ProductCardProps {
  product: Product;
  whatsappNumber: string;
  /** When provided, the card shows a Details button (menu page). */
  onViewDetails?: (product: Product) => void;
}

export function ProductCard({ product, whatsappNumber, onViewDetails }: ProductCardProps) {
  const status = availabilityLabel[product.availability];
  const canOrder = canOrderProduct(product);
  const hasVariations = Boolean(product.variations?.length);
  const href = canOrder && !hasVariations
    ? buildWhatsAppUrl(whatsappNumber, buildOrderMessage([{ name: product.name, quantity: 1 }]))
    : null;

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-sm bg-paper text-on-paper",
        !isOrderable(product.availability) && "opacity-75",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            fill
            sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ImagePlaceholder label={product.name} className="h-full w-full" />
        )}
        {product.isBestSeller && (
          <span className="absolute left-3 top-3 rounded-sm bg-accent px-2 py-1 text-xs font-semibold text-white">
            Best seller
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-tight">{product.name}</h3>
          <p className="shrink-0 text-lg font-extrabold text-brand">{priceLabel(product)}</p>
        </div>
        {product.shortDescription && <p className="text-sm opacity-80">{product.shortDescription}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="flex items-center gap-2 text-sm">
            <span className={cn("size-2 rounded-full", status.tone)} aria-hidden />
            {status.text}
          </span>
          {onViewDetails && (
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              aria-label={`View details for ${product.name}`}
              className="ml-auto text-sm font-semibold underline underline-offset-4 hover:text-brand"
            >
              Details
            </button>
          )}
          {hasVariations && canOrder ? (
            onViewDetails ? (
              <button type="button" onClick={() => onViewDetails(product)} className="rounded-sm bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition-colors hover:bg-accent">
                Choose
              </button>
            ) : (
              <Link href={`/menu?item=${product.slug}`} className="rounded-sm bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition-colors hover:bg-accent">
                Choose
              </Link>
            )
          ) : href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition-colors hover:bg-accent"
            >
              Order
            </a>
          ) : (
            <button
              type="button"
              disabled
              title={canOrder ? "WhatsApp number not set yet" : "Not available to order"}
              className="rounded-sm bg-brand/30 px-4 py-2 text-sm font-semibold text-on-paper/60"
            >
              Order
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
