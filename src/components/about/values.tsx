import { aboutValues } from "@/config/about";

export function Values() {
  return (
    <section className="cv-auto bg-alt px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="values-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <h2 id="values-heading" className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">{aboutValues.heading}</h2>
        <p className="mt-5 max-w-md text-lg text-muted">{aboutValues.intro}</p>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {aboutValues.items.map((item, i) => (
            <li key={item.title} className="reveal rounded-md border border-line bg-surface p-7">
              <span aria-hidden className="text-6xl font-extrabold leading-none text-transparent" style={{ WebkitTextStroke: "1.5px color-mix(in srgb, var(--text-main) 35%, transparent)" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-2xl font-bold tracking-tight">{item.title}</h3>
              <p className="mt-3 text-muted">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
