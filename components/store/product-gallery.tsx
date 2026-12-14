"use client";

import { useEffect, useMemo, useState } from "react";
import { clsx } from "clsx";
import { Crosshair } from "@/components/ui/marks";
import { useProductColour } from "./product-colour";

export interface GalleryImage {
  id: string;
  /** Responsive base when the file is a pre-built photograph. */
  base: string | null;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  blurData: string | null;
  /** Distinguishes the drawing from the photograph in the thumb strip. */
  kind: "foto" | "ficha";
  /** Colour code this image depicts; null when the image is not colour-specific. */
  color?: string | null;
}

const PHOTO_WIDTHS = [420, 840];

/**
 * Product gallery.
 *
 * Deliberately a client component: switching images is the one interaction on
 * this page that must feel immediate, and doing it in the browser avoids a
 * round trip per thumbnail. The first photograph is still rendered on the
 * server and marked high priority, so LCP is unaffected.
 *
 * Thumbnails are real buttons with an accessible name, so the gallery is
 * keyboard operable — not a row of clickable divs.
 */
export function ProductGallery({
  images,
  productName,
  demo,
}: {
  images: GalleryImage[];
  productName: string;
  demo: boolean;
}) {
  const selection = useProductColour();
  const colour = selection?.colour ?? null;

  /*
   * Filter to the chosen colourway.
   *
   * Exactly one photograph and one technical plate per colour, so choosing a
   * colour swaps both. Images with no colour (a shared product shot) stay
   * visible in every colourway, which is why the filter is "same colour or
   * colourless" rather than "same colour".
   */
  const forColour = useMemo(
    () =>
      colour ? images.filter((image) => !image.color || image.color === colour) : images,
    [images, colour],
  );

  const [activeId, setActiveId] = useState(images[0]?.id ?? null);

  // On a colour change, jump to that colour's photograph. Beats leaving the
  // shopper looking at the previous colour's plate while the swatch says navy.
  useEffect(() => {
    if (!colour) return;
    const preferred = forColour.find((image) => image.color === colour && image.kind === "foto")
      ?? forColour.find((image) => image.color === colour);
    if (preferred) setActiveId(preferred.id);
  }, [colour, forColour]);

  const visible = forColour.length > 0 ? forColour : images;
  const active =
    visible.find((image) => image.id === activeId) ??
    visible[0] ??
    images[0];

  if (!active) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-graphite">
        <div className="grid h-full place-items-center">
          <div className="text-center">
            <Crosshair className="mx-auto text-ice/50" />
            <p className="technical mt-3 text-[0.625rem] uppercase tracking-[0.14em] text-smoke">
              fotografia pendente
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-graphite">
        {active.blurData ? (
          <span
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${active.blurData})`,
              filter: "blur(20px)",
              transform: "scale(1.1)",
            }}
          />
        ) : null}

        {active.base ? (
          <picture>
            <source
              type="image/avif"
              srcSet={PHOTO_WIDTHS.map((w) => `${active.base}-${w}.avif ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 55vw, 92vw"
            />
            <source
              type="image/webp"
              srcSet={PHOTO_WIDTHS.map((w) => `${active.base}-${w}.webp ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 55vw, 92vw"
            />
            <img
              key={active.id}
              src={`${active.base}-840.webp`}
              srcSet={PHOTO_WIDTHS.map((w) => `${active.base}-${w}.webp ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 55vw, 92vw"
              alt={active.alt || `${productName} — imagem do artigo`}
              width={active.width ?? 840}
              height={active.height ?? 1050}
              fetchPriority="high"
              decoding="async"
              className="relative h-full w-full object-cover"
            />
          </picture>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={active.id}
            src={active.url}
            alt={active.alt || `${productName} — imagem do artigo`}
            className="relative h-full w-full object-cover"
            fetchPriority="high"
            decoding="async"
          />
        )}

        {demo && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-xs bg-ink/75 px-2 py-1 backdrop-blur-sm">
            <span className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-warn">
              imagem de demonstração
            </span>
          </div>
        )}
      </div>

      {visible.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {visible.map((image, index) => {
            const selected = image.id === active.id;
            return (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(image.id)}
                  aria-pressed={selected}
                  aria-label={`Ver ${image.kind === "ficha" ? "ficha técnica" : "fotografia"} de ${productName}${images.length > 2 ? ` (${index + 1} de ${images.length})` : ""}`}
                  className={clsx(
                    "relative block aspect-square w-full overflow-hidden rounded-xs bg-graphite transition-[box-shadow,opacity]",
                    selected
                      ? "ring-2 ring-ice ring-offset-2 ring-offset-ink"
                      : "opacity-65 hover:opacity-100",
                  )}
                >
                  {image.base ? (
                    <picture>
                      <source
                        type="image/avif"
                        srcSet={`${image.base}-420.avif 420w`}
                        sizes="120px"
                      />
                      <img
                        src={`${image.base}-420.webp`}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image.url}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {image.kind === "ficha" && (
                    <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center">
                      <span className="technical text-[0.5rem] uppercase tracking-[0.1em] text-mist">
                        ficha
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
