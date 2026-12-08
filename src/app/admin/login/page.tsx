import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { getCurrentAdmin } from "@/lib/auth/session";
import { isFirebaseConfigured } from "@/lib/firebase/admin";
import { isClientAuthConfigured } from "@/lib/firebase/client";
import { ShieldCheck, LockKeyhole } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Sign in",
};

async function LoginContent() {
  if (await getCurrentAdmin()) redirect("/admin");

  return (
    <LoginForm
      configured={isFirebaseConfigured() && isClientAuthConfigured()}
    />
  );
}

export default function LoginPage() {
  return (
    <main className="admin-root relative flex min-h-screen items-center justify-center overflow-hidden bg-main px-4 py-12">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-accent/10 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-brand/15 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <ThemeToggle className="absolute right-5 top-5 z-20" />

      <div className="relative z-10 w-full max-w-[420px]">

        {/* Logo */}
        <div className="mb-9 flex flex-col items-center">
          <Logo className="mb-5 h-16" />
        </div>

        {/* Login card */}
        <div className="overflow-hidden rounded-xl bg-surface/90 shadow-2xl shadow-black/20 backdrop-blur-xl">

          {/* Card accent */}
          <div className="h-1 w-full bg-gradient-to-r from-brand via-accent to-brand-deep" />

          <div className="p-7 sm:p-9">

            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className=" flex h-12 w-12 items-center justify-center rounded-xl border border-accent/20 bg-accent/10">
                <LockKeyhole className="h-5 w-5 text-accent" />
              </div>
              <p className=" text-[11px] font-bold uppercase tracking-[0.25em] text-accent-text">
                Administrator access
              </p>
              </div>


              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Welcome back.
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sign in to access your dashboard and manage your platform.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="h-48 animate-pulse rounded-lg bg-alt" />
              }
            >
              <LoginContent />
            </Suspense>

            {/* Security footer */}
            <div className="mt-8 flex items-center justify-center gap-2 border-t border-line pt-5">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span className="text-xs text-muted">
                Secure administrator authentication
              </span>
            </div>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-muted">
          Protected access · Authorized personnel only
        </p>
      </div>
    </main>
  );
}