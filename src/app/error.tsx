"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="px-[var(--page-pad)] py-40 text-center">
      <h1 className="text-3xl font-bold">We could not load this page</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">Please try again. If it keeps happening, contact us on WhatsApp.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-sm bg-accent px-6 py-3 font-semibold text-white">
        Try again
      </button>
    </div>
  );
}
