"use client";

import Link from "next/link";
import { useState } from "react";
import { clsx } from "clsx";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/marks";
import { HeroRotator } from "./hero-rotator";
import { ButtonLink } from "@/components/ui/button";
import { STORE } from "@/lib/constants";

/**
 * Storefront hero.
 *
 * A full-bleed photograph with the headline sitting on it, left-aligned, plus a
 * vertical rail of short links on the right and a signal block below — the
 * poster layout, not a centred composition. There is no 3D layer: an
 * art-directed photograph renders on every device, weighs a fraction as much,
 * and looks the same everywhere. A WebGL object was a second, slower path that
 * nobody with a phone would ever see.
 *
 * The photograph has to carry this on its own, so the copy sits in a column
 * that never overlaps the subject: the master is framed with the garment in the
 * right third and the left falling to near-black.
 */
export function Hero({
  whatsapp,
  productCount,
  images,
}: {
  whatsapp: string | null;
  productCount: number;
  /** Hero stills from the manifest. First one is the LCP and is preloaded. */
  images: { base: string; poster: string; alt: string }[];
}) {
  // Hero is a client component only because the frame indicators track the
  // rotator. Every image inside still renders server-side on first paint.
  const [frame, setFrame] = useState(0);
  // Choosing a frame by hand stops the rotation; otherwise the timer would
  // replace the chosen image almost immediately, which reads as a bug.
  const [pinned, setPinned] = useState(false);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative -mt-[calc(var(--header-h)+26px)] overflow-hidden bg-ink"
    >
      {/*
        Three stills, cross-fading. The first is preloaded from the page head and
        rendered eagerly; the other two are lazy, so the hero is never three
        images on a phone's data plan.
      */}
      <HeroRotator images={images} index={frame} onIndexChange={setFrame} paused={pinned} />

      {/* Legibility grade: dense on the left where the type sits, clearing to
          the right so the garment stays fully visible. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,#060607_0%,rgba(6,6,7,0.94)_26%,rgba(6,6,7,0.74)_46%,rgba(6,6,7,0.22)_72%,rgba(6,6,7,0.08)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,rgba(6,6,7,0.92),transparent)]"
      />

      <div className="shell relative flex min-h-[max(84svh,600px)] flex-col justify-between pb-8 pt-[calc(var(--header-h)+56px)]">
        <div className="flex flex-1 items-center">
          {/* ------------------------------ copy ---------------------------- */}
          <div className="max-w-[46rem]">
            <p className="technical flex items-center gap-2 text-[0.625rem] uppercase leading-relaxed tracking-[0.22em] text-mist">
              <span aria-hidden className="h-px w-6 bg-signal" />
              Uniforme escolar · {STORE.city}
            </p>

            <h1
              id="hero-title"
              className="display mt-6 text-[clamp(2.9rem,9.4vw,7.6rem)] text-bone"
            >
              {/*
                "Uniforme" is avoided in the display face: Oswald's capital I is
                a bare stem, so at poster size it reads as "UNlFORME" on phones,
                where the letter-spacing that fixes it on desktop is not enough.
                "A mesma peça" carries the same meaning and no ambiguity.
              */}
              <span className="block">A mesma peça</span>
              <span className="block text-signal">Em cada cor</span>
              <span className="block">Da lista</span>
            </h1>

            <p className="mt-7 max-w-[46ch] text-[0.9375rem] leading-relaxed text-mist sm:text-base">
              Camisas, polos, calças e saias de uniforme escolar, em tamanhos por idade ou por
              altura. Desenhado, cortado e produzido em Moçambique — cada cor descrita como deve ser.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="/catalogo" size="lg" variant="signal" className="group">
                Ver o catálogo
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </ButtonLink>
              {whatsapp ? (
                <ButtonLink
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                >
                  <WhatsAppIcon />
                  Falar com a loja
                </ButtonLink>
              ) : (
                <ButtonLink href="/contacto" variant="secondary" size="lg">
                  Falar com a loja
                </ButtonLink>
              )}
            </div>
          </div>

        </div>

        {/* --------------------------- bottom band -------------------------- */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-bone/15 pt-5">
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            {[
              ["Peças", productCount > 0 ? String(productCount).padStart(2, "0") : "—"],
              ["Tamanhos", "4–16 anos · 104–164 cm"],
              ["Pedidos", "WhatsApp"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="technical text-[0.5625rem] uppercase tracking-[0.2em] text-smoke">
                  {label}
                </dt>
                <dd className="technical mt-1 text-[0.75rem] text-bone">{value}</dd>
              </div>
            ))}
          </dl>

          {/* Frame indicators, in the flow of the bottom band: one segment per
              still. They report position and let the shopper stop on a frame. */}
          {images.length > 1 && (
            <div className="flex items-center gap-1.5" role="group" aria-label="Imagens do hero">
              {images.map((image, i) => (
                <button
                  key={image.base}
                  type="button"
                  onClick={() => {
                    setFrame(i);
                    setPinned(true);
                  }}
                  aria-label={`Imagem ${i + 1} de ${images.length}`}
                  aria-current={i === frame}
                  className={clsx(
                    "h-[3px] w-9 transition-colors duration-300",
                    i === frame ? "bg-signal" : "bg-bone/30 hover:bg-bone/60",
                  )}
                />
              ))}
            </div>
          )}

          {/*
            Section rail. Sits in the bottom band rather than beside the
            headline: the garment occupies the right of the photograph, and a
            rail there lands on the shirt.
          */}
          <nav
            aria-label="Secções da página"
            className="hidden shrink-0 items-center gap-6 border-l border-bone/15 pl-6 lg:flex"
          >
            {[
              { href: "#coleccoes", label: "Peças" },
              { href: "#destaques", label: "Destaques" },
              { href: "#lookbook", label: "Lookbook" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="technical inline-flex min-h-[32px] items-center text-[0.5625rem] uppercase tracking-[0.18em] text-smoke transition-colors hover:text-bone"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* The one signal block: a link, not decoration. */}
          <Link
            href="/catalogo?categoria=camisas-e-camiseiras"
            className="group hidden max-w-[13rem] bg-signal p-4 text-ink transition-colors hover:bg-signal/90 sm:block"
          >
            <span className="technical block text-[0.5625rem] uppercase tracking-[0.18em] text-ink/70">
              Começar por
            </span>
            <span className="mt-1.5 block text-[0.9375rem] leading-tight tracking-[-0.01em]">
              Camisas &amp; camiseiras
            </span>
            <ArrowRight className="mt-3 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
