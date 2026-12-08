import Image from "next/image";
import Link from "next/link";

interface BrandIntroProps {
  heading: string;
  body: string;
  imageUrl: string;
}

export function BrandIntro({ heading, body, imageUrl }: BrandIntroProps) {
  return (
    <section className="cv-auto px-(--page-pad) py-(--section-y)" aria-labelledby="intro-heading">
      <div className="mx-auto grid max-w-(--container) items-center gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div className="reveal">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-accent-text">About us</p>
          <h2 id="intro-heading" className="text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">{heading}</h2>
          <p className="mt-6 max-w-md text-lg text-muted">{body}</p>
          <Link
            href="/about"
            className="mt-8 inline-block rounded-sm bg-inverse px-6 py-3 font-semibold text-on-inverse transition-colors duration-300 hover:bg-accent hover:text-white"
          >
            More about Yanga Cuisine
          </Link>
        </div>
        <div className="relative aspect-5/4 overflow-hidden rounded-sm bg-alt md:translate-y-6">
          <Image
            src={imageUrl || "/brand/rice-collage.jpg"}
            alt="Four Yanga Cuisine rice dishes side by side"
            fill
            sizes="(min-width:800px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
