import Image from "next/image";
import { cn } from "@/lib/utils";

/** Provisional wordmark traced from Instagram. Swap /public/brand/logo.svg when the original is supplied. */
export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo.svg"
      alt="Yanga Cuisine"
      width={676}
      height={252}
      priority
      className={cn("h-12 w-auto", className)}
    />
  );
}
