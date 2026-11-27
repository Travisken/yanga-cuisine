"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { submitContact } from "@/actions/contact";
import { cn } from "@/lib/utils";

const field = "w-full rounded-sm border bg-surface px-3 py-3 text-sm placeholder:text-muted disabled:opacity-60";

export function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) });

  async function onSubmit(values: ContactInput) {
    setStatus(null);
    try {
      const res = await submitContact(values);
      if (res.ok) {
        setStatus({ ok: true, text: "Thanks. We have your message and will reply soon." });
        reset();
      } else setStatus({ ok: false, text: res.error });
    } catch {
      setStatus({ ok: false, text: "Something went wrong sending your message. Try again in a moment." });
    }
  }

  const rows: { name: keyof ContactInput; label: string; type?: string; multiline?: boolean }[] = [
    { name: "name", label: "Name" },
    { name: "contact", label: "Email or phone number" },
    { name: "subject", label: "Subject" },
    { name: "message", label: "Message", multiline: true },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {rows.map((r) => {
        const err = errors[r.name]?.message;
        const common = {
          id: r.name,
          disabled: isSubmitting,
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `${r.name}-error` : undefined,
          className: cn(field, err ? "border-error" : "border-line"),
          ...register(r.name),
        };
        return (
          <div key={r.name}>
            <label htmlFor={r.name} className="mb-1.5 block text-sm font-semibold">{r.label}</label>
            {r.multiline ? <textarea rows={5} {...common} /> : <input type="text" {...common} />}
            {err && <p id={`${r.name}-error`} className="mt-1 text-sm text-error">{err}</p>}
          </div>
        );
      })}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-sm bg-accent px-6 py-3.5 font-semibold text-white transition-colors hover:bg-ink hover:text-brand disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
      {status && (
        <p role="status" className={cn("rounded-sm border px-4 py-3 text-sm", status.ok ? "border-success text-success" : "border-error text-error")}>
          {status.text}
        </p>
      )}
    </form>
  );
}
