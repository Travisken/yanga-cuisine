import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";
import { getCurrentAdmin } from "@/lib/auth/session";
import { isFirebaseConfigured } from "@/lib/firebase/admin";
import { isClientAuthConfigured } from "@/lib/firebase/client";

export const metadata: Metadata = { title: "Sign in" };

async function LoginContent() {
  if (await getCurrentAdmin()) redirect("/admin");
  return <LoginForm configured={isFirebaseConfigured() && isClientAuthConfigured()} />;
}

export default function LoginPage() {
  return (
    <div className="admin-root flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center rounded-md bg-brand-deep p-6">
          <Logo className="h-14" />
        </div>
        <h1 className="mb-6 text-2xl font-bold">Admin sign in</h1>
        <Suspense fallback={<div className="h-48 animate-pulse rounded-md bg-alt" />}>
          <LoginContent />
        </Suspense>
      </div>
    </div>
  );
}
