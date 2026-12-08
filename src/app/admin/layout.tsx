import type { Metadata } from "next";
import { ThemedToaster } from "@/components/admin/themed-toaster";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Yanga Cuisine Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ThemedToaster />
    </>
  );
}
