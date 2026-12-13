"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Cinematic hero still.
 *
 * This is the *base layer* of the hero and the only one most visitors will see.
 * It is a real photograph, art-directed so the subject sits in the right third
 * and the left two-thirds stay empty for the headline — the composition is the
 * layout, not a backdrop behind one.
 *
 * Motion is deliberately minimal and continuous: a slow Ken Burns drift plus a
 * barely-perceptible parallax tied to scroll position. Both are transform-only,
 * so they run on the compositor. Under `prefers-reduced-motion` the motion is
 * removed entirely and the poster simply sits there.
 *
 * Delivered as <picture> with AVIF → WebP at three widths. The 960px variant is
 * preloaded by the page so LCP starts immediately; wider screens upgrade in
 * place without a flash.
 */
export function HeroPhoto({
  base = "/media/hero/hero-01",
  widths = [960, 1600, 2400],
}: {
  base?: string;
  widths?: number[];
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        // Cap the drift so the image never detaches from its frame.
        const shift = Math.min(y * 0.12, 90);
        if (layerRef.current) {
          layerRef.current.style.transform = `translate3d(0, ${shift}px, 0)`;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const srcSet = (format: "avif" | "webp") =>
    widths.map((w) => `${base}-${w}.${format} ${w}w`).join(", ");

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/*
        The image is scaled slightly and offset so the Ken Burns drift never
        reveals an edge. `will-change` is scoped to this element only.
      */}
      <div
        ref={layerRef}
        className="absolute inset-0 will-change-transform"
        style={{ animation: "zg-hero-drift 48s ease-in-out infinite alternate" }}
      >
        <picture>
          <source type="image/avif" srcSet={srcSet("avif")} sizes="100vw" />
          <source type="image/webp" srcSet={srcSet("webp")} sizes="100vw" />
          <img
            src={`${base}-1600.webp`}
            srcSet={srcSet("webp")}
            sizes="100vw"
            alt=""
            aria-hidden
            width={2400}
            height={1350}
            fetchPriority="high"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className="h-full w-full scale-[1.08] object-cover object-[72%_50%] transition-opacity duration-[1200ms] ease-out"
            style={{ opacity: loaded ? 1 : 0 }}
          />
        </picture>
      </div>

      {/*
        Two grades over the photo, both doing layout work:
          1. a left-to-right falloff so the headline sits on near-black while the
             garment stays fully lit;
          2. a bottom grade so the spec strip and scroll cue stay legible.
        Blending them as one element keeps the DOM shallow.
      */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #060607 0%, rgba(6,6,7,0.94) 26%, rgba(6,6,7,0.55) 52%, rgba(6,6,7,0.12) 74%, rgba(6,6,7,0.30) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background: "linear-gradient(to top, #060607 4%, rgba(6,6,7,0.72) 34%, transparent 100%)",
        }}
      />
      {/* Fine grain: a single tiled SVG noise, no raster cost. */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.055] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/></filter><rect width='140' height='140' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  );
}
