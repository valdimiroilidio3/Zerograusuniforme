import Link from "next/link";
import { formatMZN } from "@/lib/money";
import type { ProductSummary } from "@/lib/types";
import { labelSize, summariseSizes } from "@/lib/sort-sizes";
import { SmartImage } from "./media/smart-image";

/**
 * Catalogue card.
 *
 * Sits on paper, so it is built the other way round from the dark sections: no
 * frame, no chip, no crosshair. The photograph is the tile, the name and price
 * sit underneath it on the left, and the colour swatches sit on the right —
 * exactly the hierarchy a shopper scans: shape, price, colour.
 *
 * The demo marker stays, but as a quiet line rather than a badge over the
 * image: on a light ground a floating chip reads as a design element and would
 * end up looking like a real "new in" tag.
 */
export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductSummary;
  priority?: boolean;
}) {
  const sizes = summariseSizes(product.sizes);

  return (
    <article className="group relative">
      <Link
        href={`/produto/${product.slug}`}
        className="block focus-visible:outline-none"
        aria-label={`${product.name} — ${formatMZN(product.basePrice)}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-paper-soft">
          {product.photo ? (
            <SmartImage
              base={product.photo.base}
              alt={`${product.name} — fotografia`}
              width={product.photo.width}
              height={product.photo.height}
              blurData={product.photo.blurData}
              priority={priority}
              sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 46vw"
              className="h-full w-full"
              imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : product.primaryImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.primaryImage}
              alt={`${product.name} — ficha técnica`}
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <span className="technical text-[0.625rem] uppercase tracking-[0.14em] text-paper-muted">
                imagem pendente
              </span>
            </div>
          )}

          {!product.inStock && (
            <span className="absolute inset-x-0 bottom-0 bg-graphite-ink/85 py-1.5 text-center">
              <span className="technical text-[0.625rem] uppercase tracking-[0.14em] text-warn">
                esgotado
              </span>
            </span>
          )}
        </div>

        {/* Name + price row, then the variant signal underneath. Two lines of
            information, nothing else: the grid has to stay scannable. */}
        <div className="mt-3 flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-[0.9375rem] leading-tight tracking-[-0.01em] text-graphite-ink">
            {product.name}
          </h3>
          <span className="technical shrink-0 text-[0.8125rem] text-graphite-ink/70">
            {formatMZN(product.basePrice)}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="technical min-w-0 truncate text-[0.5625rem] uppercase tracking-[0.12em] text-paper-muted">
            {sizes || product.sku}
          </p>

          <div className="flex shrink-0 items-center gap-1.5" aria-hidden>
            {product.colors.slice(0, 4).map((colour) => (
              <span
                key={colour.name}
                className="h-2.5 w-2.5 rounded-full ring-1 ring-inset ring-graphite-ink/25"
                style={{ backgroundColor: colour.hex ?? "#8b8b93" }}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="technical text-[0.5rem] text-paper-muted">
                +{product.colors.length - 4}
              </span>
            )}
          </div>
        </div>

        {product.colors.length > 0 && (
          <span className="sr-only">{product.colors.map((c) => c.name).join(", ")}.</span>
        )}
        {product.sizes.length > 0 && (
          <span className="sr-only">
            Tamanhos: {product.sizes.map((size) => labelSize(size)).join(", ")}.
          </span>
        )}
      </Link>
    </article>
  );
}
