"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { getClientAuth } from "@/lib/firebase/client";
import { createSession } from "@/actions/auth";

const input =
  "w-full rounded-sm border border-line bg-main py-3.5 pl-11 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted/60 focus:border-none focus:ring-1 focus:ring-accent/5 disabled:cursor-not-allowed disabled:opacity-60";

export function LoginForm({
  configured,
}: {
  configured: boolean;
}) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const data = new FormData(e.currentTarget);

    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const auth = getClientAuth();

      const cred = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const res = await createSession(
        await cred.user.getIdToken()
      );

      await auth.signOut();

      if (res.ok) {
        router.replace("/admin");
        router.refresh();
      } else {
        setError(res.error);
        setBusy(false);
      }
    } catch {
      setError(
        "Sign-in failed. Check your details, or ask a super admin for access."
      );
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">

      {/* Configuration warning */}
      {!configured && (
        <div
          role="alert"
          className="flex gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />

          <p className="text-sm leading-relaxed text-warning">
            Sign-in is not configured yet. Add your Firebase values to{" "}
            <code className="font-semibold">.env.local</code>.
            See docs/ADMIN_SETUP.md.
          </p>
        </div>
      )}

      {/* Email */}
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-foreground"
        >
          Email address
        </label>

        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />

          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="admin@example.com"
            required
            disabled={!configured || busy}
            className={input}
          />
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-foreground"
        >
          Password
        </label>

        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />

          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            disabled={!configured || busy}
            className={`${input} pr-12`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={!configured || busy}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm text-muted transition-colors hover:bg-alt hover:text-foreground disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" />
            ) : (
              <Eye className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-error/20 bg-error/5 p-3"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />

          <p className="text-sm leading-relaxed text-error">
            {error}
          </p>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={!configured || busy}
        className="group flex w-full items-center justify-center gap-2 rounded-sm bg-accent px-6 py-4 text-sm font-bold text-white shadow-lg shadow-accent/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand hover:shadow-xl hover:shadow-brand/20 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            Sign in to dashboard
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </>
        )}
      </button>
    </form>
  );
}