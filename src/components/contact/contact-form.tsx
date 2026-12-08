"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { submitContact } from "@/actions/contact";
import { cn } from "@/lib/utils";

const field =
  "w-full border-0 border-b bg-transparent px-0 py-3 text-sm text-ink placeholder:text-muted focus:border-b-2 focus:border-accent-text focus:outline-none disabled:opacity-60";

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

  const rows: { name: keyof ContactInput; label: string; placeholder: string; multiline?: boolean }[] = [
    { name: "name", label: "Full name", placeholder: "Your name" },
    { name: "contact", label: "Email or phone number", placeholder: "How can we reach you?" },
    { name: "subject", label: "Subject", placeholder: "What is this about?" },
    { name: "message", label: "Message", placeholder: "Tell us what you need", multiline: true },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {rows.map((r) => {
        const err = errors[r.name]?.message;
        const common = {
          id: r.name,
          placeholder: r.placeholder,
          disabled: isSubmitting,
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `${r.name}-error` : undefined,
          className: cn(field, err ? "border-error" : "border-line"),
          ...register(r.name),
        };
        return (
          <div key={r.name}>
            <label htmlFor={r.name} className="block text-xs font-semibold uppercase tracking-wider text-muted">{r.label}</label>
            {r.multiline ? <textarea rows={4} {...common} /> : <input type="text" {...common} className={cn(field, err ? "border-error" : "border-line")} />}
            {err && <p id={`${r.name}-error`} className="mt-1 text-sm text-error">{err}</p>}
          </div>
        );
      })}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-sm bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse disabled:opacity-60"
      >
        <Send className="size-4" aria-hidden />
        {isSubmitting ? "Sending…" : "Send a message"}
      </button>
      {status && (
        <p role="status" className={cn("rounded-sm border px-4 py-3 text-sm", status.ok ? "border-success text-success" : "border-error text-error")}>
          {status.text}
        </p>
      )}
    </form>
  );
}