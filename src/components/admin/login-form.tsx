"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";
import { createSession } from "@/actions/auth";

const input = "w-full rounded-sm border border-line bg-surface px-3 py-3 text-sm disabled:opacity-60";

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
    const auth = getClientAuth();
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const res = await createSession(await cred.user.getIdToken());
      await auth.signOut(); // the server session cookie is all we keep
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
      } else {
        setError(res.error);
        setBusy(false);
      }
    } catch {
      setError("Sign-in failed. Check your details, or ask a super admin for access.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {!configured && (
        <p role="alert" className="rounded-sm border border-warning px-4 py-3 text-sm">
          Sign-in is not set up yet. Add the Firebase values to <code>.env.local</code> (see docs/ADMIN_SETUP.md).
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" disabled={!configured || busy} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" disabled={!configured || busy} className={input} />
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      <button
        type="submit"
        disabled={!configured || busy}
        className="w-full rounded-sm bg-accent px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
