"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/components/theme/use-theme";

/** Notifications that follow the dark/light setting. */
export function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster theme={theme} position="top-right" richColors closeButton />;
}
