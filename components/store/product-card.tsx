import Link from "next/link";
import { formatMZN } from "@/lib/money";
import type { ProductSummary } from "@/lib/types";
import { Crosshair } from "@/components/ui/marks";
import { SmartImage } from "./media/smart-image";

/**
 * Catalogue card.
 *
 * Two image paths on purpose: catalogue photography is pre-built AVIF/WebP with
 * a width srcset (SmartImage), while files uploaded through the admin panel are
 * a single optimised file served from /api/uploads — there is nothing to choose
 * between, so they stay a plain <img>.
 */
export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductSummary;
  priority?: boolean;
}) {
  return (
    <article className="group relative">
      <Link
        href={`/produto/${product.slug}`}
        className="block focus-visible:outline-none"
        aria-label={`${product.name} — ${formatMZN(product.basePrice)}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xs bg-graphite">
          {product.photo ? (
            <SmartImage
              base={product.photo.base}
              alt={`${product.name} — fotografia`}
              width={product.photo.width}
              height={product.photo.height}
              blurData={product.photo.blurData}
              priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 45vw"
              className="h-full w-full"
              imgClassName="transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
          ) : product.primaryImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.primaryImage}
              alt={`${product.name} — ficha técnica`}
              className="h-full w-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <span className="technical text-[0.625rem] uppercase tracking-[0.14em] text-smoke">
                imagem pendente
              </span>
            </div>
          )}

          <span className="absolute left-2.5 top-2.5 rounded-xs bg-ink/70 px-1.5 py-0.5 backdrop-blur-sm">
            <span className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-mist">
              demo
            </span>
          </span>

          {!product.inStock && (
            <span className="absolute inset-x-0 bottom-0 bg-ink/85 py-1.5 text-center backdrop-blur-sm">
              <span className="technical text-[0.625rem] uppercase tracking-[0.14em] text-warn">
                esgotado
              </span>
            </span>
          )}

          <span
            aria-hidden
            className="absolute right-2.5 top-2.5 text-bone/0 transition-colors duration-300 group-hover:text-ice/70"
          >
            <Crosshair />
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[0.9375rem] leading-tight tracking-[-0.015em] text-bone">
              {product.name}
            </h3>
            <p className="technical mt-1 truncate text-[0.5625rem] uppercase tracking-[0.14em] text-smoke">
              {product.sku}
            </p>
          </div>
          <span className="technical shrink-0 text-[0.8125rem] text-mist">
            {formatMZN(product.basePrice)}
          </span>
        </div>

        {/* Variant signal kept compact: colour swatches + size range, so the
            grid stays scannable instead of turning into a metadata wall. */}
        {(product.colors.length > 0 || product.sizes.length > 0) && (
          <div className="mt-2 flex items-center gap-2">
            {product.colors.length > 0 && (
              <span className="flex items-center gap-1" aria-hidden>
                {product.colors.slice(0, 4).map((colour) => (
                  <span
                    key={colour.name}
                    className="h-2 w-2 rounded-full ring-1 ring-inset ring-white/25"
                    style={{ backgroundColor: colour.hex ?? "#8b8b93" }}
                  />
                ))}
              </span>
            )}
            <span className="technical truncate text-[0.5625rem] uppercase tracking-[0.12em] text-smoke">
              {product.colors.length > 0 && (
                <span className="sr-only">
                  {product.colors.map((c) => c.name).join(", ")}.{" "}
                </span>
              )}
              {product.sizes.length > 0 &&
                (product.sizes.length > 5
                  ? `${product.sizes[0]}–${product.sizes[product.sizes.length - 1]}`
                  : product.sizes.join(" "))}
            </span>
          </div>
        )}
      </Link>
    </article>
  );
}
