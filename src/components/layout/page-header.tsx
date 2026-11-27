import Link from "next/link";

export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-[var(--container)]">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span aria-hidden className="mx-2">/</span>
        <span aria-current="page" className="text-ink">{title}</span>
      </nav>
      <h1 className="display max-w-4xl">{title}</h1>
      {intro && <p className="mt-5 max-w-lg text-lg text-muted">{intro}</p>}
    </div>
  );
}
