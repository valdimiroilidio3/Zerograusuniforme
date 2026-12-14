import Link from "next/link";
import { ArrowRight } from "@/components/ui/marks";

/**
 * Lookbook strip.
 *
 * A full-bleed mosaic of photographs with an editorial block overlaid on the
 * left tile, as on the reference: big condensed type, a short line of copy, and
 * one link out. The copy sits on the darkest tile so the words never fight the
 * photograph.
 *
 * Deliberately not a carousel. A carousel hides two of three images from
 * everyone and breaks keyboard and screen-reader flow for a strip that only
 * needs to show range.
 */
export function Lookbook({
  images,
}: {
  images: { src: string; alt: string }[];
}) {
  if (images.length === 0) return null;

  return (
    <section aria-labelledby="lookbook-title" className="bg-ink">
      <div className="grid lg:grid-cols-[1fr_1fr_1fr]">
        {/* -------------------------- editorial tile ------------------------ */}
        <div className="relative flex min-h-[420px] flex-col justify-between bg-carbon p-8 sm:p-10 lg:min-h-[560px]">
          <p className="technical text-[0.625rem] uppercase tracking-[0.22em] text-smoke">
            Lookbook · MMXXVI
          </p>

          <div>
            <h2
              id="lookbook-title"
              className="display text-[clamp(2.4rem,6vw,4.4rem)] text-bone"
            >
              <span className="block">A escola</span>
              <span className="block text-outline">em cada</span>
              <span className="block">dia</span>
            </h2>
            <p className="mt-5 max-w-[34ch] text-[0.875rem] leading-relaxed text-mist">
              Peças reais, em cores reais. Sem emblemas de fantasia: o que se vê é o que a escola
              pede na lista.
            </p>
            <Link
              href="/catalogo"
              className="technical group mt-8 inline-flex items-center gap-2 border border-bone/25 px-4 py-3 text-[0.625rem] uppercase tracking-[0.16em] text-bone transition-colors hover:border-signal hover:text-signal"
            >
              Ver o catálogo
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* ---------------------------- photo tiles ------------------------ */}
        {images.slice(0, 2).map((image, index) => (
          <figure
            key={image.src}
            className="relative min-h-[320px] overflow-hidden bg-graphite lg:min-h-[560px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-[linear-gradient(0deg,rgba(6,6,7,0.9),transparent)] px-5 pb-5 pt-14">
              <span className="technical text-[0.625rem] uppercase tracking-[0.16em] text-bone">
                {index === 0 ? "Uniforme diário" : "Cerimónia"}
              </span>
              <span className="technical text-[0.5625rem] uppercase tracking-[0.16em] text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
