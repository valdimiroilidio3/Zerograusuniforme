import { clsx } from "clsx";

/**
 * Responsive photograph for catalogue and product pages.
 *
 * Why not next/image: imagery is served as pre-built, immutable AVIF/WebP from
 * `public/media` (already the optimal encode for each width). Routing it
 * through the image optimiser would re-encode per request for no gain, and it
 * would keep `/api/uploads` — which serves photographer uploads that must not
 * be publicly enumerate-or-cache — out of the public pipeline.
 *
 * What it gives us instead, explicitly:
 *   • AVIF first, WebP second, through <picture>
 *   • width-descriptor srcset with intrinsic dimensions on the <img>, so the
 *     browser reserves the box before paint (no layout shift)
 *   • a blurred LQIP painted underneath, faded out on load
 *   • lazy by default, eager + high priority for above-the-fold cards
 */
export function SmartImage({
  base,
  alt,
  width,
  height,
  blurData,
  widths = [420, 840],
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw",
  priority = false,
  className,
  imgClassName,
  tone = "dark",
}: {
  /** Path without width/extension, e.g. `/media/products/polo-servico`. */
  base: string;
  alt: string;
  width: number;
  height: number;
  blurData?: string | null;
  widths?: number[];
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Placeholder behind the photo while it decodes. */
  tone?: "dark" | "transparent";
}) {
  const srcSet = (format: "avif" | "webp") =>
    widths.map((w) => `${base}-${w}.${format} ${w}w`).join(", ");

  const largest = widths[widths.length - 1];

  return (
    <span
      className={clsx("relative block overflow-hidden", className)}
      style={{ backgroundColor: tone === "dark" ? "var(--color-graphite)" : "transparent" }}
    >
      {blurData ? (
        // Painted under the photo; the <img> covers it once decoded.
        <span
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${blurData})`, filter: "blur(18px)", transform: "scale(1.1)" }}
        />
      ) : null}

      <picture>
        <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
        <img
          src={`${base}-${largest}.webp`}
          srcSet={srcSet("webp")}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          className={clsx("relative h-full w-full object-cover", imgClassName)}
        />
      </picture>
    </span>
  );
}
