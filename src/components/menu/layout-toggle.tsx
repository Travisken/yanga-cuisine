"use client";

import { LayoutGrid, List } from "lucide-react";
import type { MenuLayout } from "./use-menu-layout";
import { cn } from "@/lib/utils";

const options: { value: MenuLayout; label: string; Icon: typeof List }[] = [
  { value: "cards", label: "Cards", Icon: LayoutGrid },
  { value: "list", label: "List", Icon: List },
];

export function LayoutToggle({ value, onChange }: { value: MenuLayout; onChange: (layout: MenuLayout) => void }) {
  return (
    <div role="group" aria-label="Menu layout" className="flex shrink-0 rounded-sm border border-line p-0.5">
      {options.map(({ value: v, label, Icon }) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          aria-label={`${label} layout`}
          onClick={() => onChange(v)}
          className={cn(
            "flex items-center gap-2 rounded-[0.3rem] px-3 py-2 text-sm font-semibold transition-colors",
            value === v ? "bg-inverse text-on-inverse" : "text-ink/75 hover:text-ink",
          )}
        >
          <Icon className="size-4" aria-hidden />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}