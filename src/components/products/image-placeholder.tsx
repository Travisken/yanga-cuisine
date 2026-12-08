import { cn } from "@/lib/utils";

/** Branded stand-in shown until a real Yanga Cuisine photo is uploaded. */
export function ImagePlaceholder({ label, className }: { label?: string; className?: string }) {
  return (
    <div
      data-theme="dark"
      role="img"
      aria-label={label ? `${label}: photo coming soon` : "Photo coming soon"}
      className={cn(
        "contour-bg flex items-center justify-center bg-gradient-to-br from-brand to-brand-deep text-center text-ink",
        className,
      )}
    >
      <span className="px-4 text-sm font-medium text-muted">Photo coming soon</span>
    </div>
  );
}
