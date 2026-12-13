"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";
import { formatMZNDetailed } from "@/lib/money";
import { CloseIcon } from "@/components/ui/marks";
import { Button, ButtonLink } from "@/components/ui/button";
import { clsx } from "clsx";

/**
 * Slide-over cart. Uses a native <dialog> so focus trapping, Escape handling
 * and inert background content come from the platform rather than custom JS.
 */
export function CartDrawer() {
  const { summary, isOpen, closeCart, setQuantity, removeItem, isLoading, error } = useCart();

  if (!isOpen) return null;

  const lines = summary?.lines ?? [];
  const issues = summary?.issues ?? [];
  const empty = lines.length === 0;

  return (
    <div className="fixed inset-0 z-[90]" role="presentation">
      <button
        type="button"
        aria-label="Fechar carrinho"
        onClick={closeCart}
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l border-bone/12 bg-carbon shadow-pop"
      >
        <header className="flex items-center justify-between border-b border-bone/10 px-6 py-5">
          <div>
            <h2 id="cart-title" className="text-lg tracking-[-0.02em]">
              Carrinho
            </h2>
            <p className="label mt-1 !text-[0.625rem]">
              {summary?.itemCount ?? 0} {summary?.itemCount === 1 ? "artigo" : "artigos"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="grid h-9 w-9 place-items-center rounded-sm text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone"
            aria-label="Fechar carrinho"
          >
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {empty && (
            <div className="flex h-full flex-col items-start justify-center gap-4 py-16">
              <p className="text-xl tracking-[-0.02em] text-bone">O carrinho está vazio.</p>
              <p className="max-w-[30ch] text-sm leading-relaxed text-smoke">
                Explore o catálogo e adicione artigos para preparar o seu pedido por WhatsApp.
              </p>
              <ButtonLink href="/catalogo" onClick={closeCart} variant="secondary" size="sm">
                Ver catálogo
              </ButtonLink>
            </div>
          )}

          {error && (
            <p role="alert" className="mb-4 border border-ember/30 bg-ember/[0.08] px-3 py-2 text-xs text-ember">
              {error}
            </p>
          )}

          {/*
            Lines the server dropped (sold out since the tab was opened, variant
            retired, article unpublished). Without this the customer would watch
            an item vanish from the basket with no explanation.
          */}
          {issues.length > 0 && (
            <ul
              role="status"
              className="mb-4 space-y-1 border border-warn/30 bg-warn/[0.07] px-3 py-2 text-xs text-warn"
            >
              {issues.map((issue) => (
                <li key={issue.key + issue.message}>{issue.message}</li>
              ))}
            </ul>
          )}

          <ul className="flex flex-col divide-y divide-bone/[0.08]">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-4 py-4 first:pt-0">
                <Link
                  href={`/produto/${line.slug}`}
                  onClick={closeCart}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xs bg-graphite"
                >
                  {line.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={line.image}
                      alt={line.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-[0.625rem] text-smoke">
                      s/ imagem
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/produto/${line.slug}`}
                        onClick={closeCart}
                        className="block truncate text-sm text-bone hover:underline"
                      >
                        {line.name}
                      </Link>
                      <p className="technical mt-0.5 text-[0.625rem] uppercase tracking-[0.12em] text-smoke">
                        {line.sku}
                        {line.size ? ` · ${line.size}` : ""}
                        {line.color ? ` · ${line.color}` : ""}
                      </p>
                    </div>
                    <span className="technical shrink-0 text-sm text-bone">
                      {formatMZNDetailed(line.lineTotal)}
                    </span>
                  </div>

                  {line.issue && (
                    <p className="mt-1 text-[0.6875rem] text-ember">{line.issue}</p>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-xs border border-bone/15">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            { productId: line.productId, variantId: line.variantId },
                            line.quantity - 1,
                          )
                        }
                        className="grid h-8 w-8 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone"
                        aria-label={`Diminuir quantidade de ${line.name}`}
                      >
                        −
                      </button>
                      <span className="technical w-8 text-center text-xs" aria-live="polite">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            { productId: line.productId, variantId: line.variantId },
                            line.quantity + 1,
                          )
                        }
                        className="grid h-8 w-8 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone"
                        aria-label={`Aumentar quantidade de ${line.name}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeItem({ productId: line.productId, variantId: line.variantId })
                      }
                      className="technical text-[0.625rem] uppercase tracking-[0.12em] text-smoke underline-offset-4 transition-colors hover:text-ember hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {isLoading && !empty && (
            <p className="technical mt-2 text-[0.625rem] uppercase tracking-[0.12em] text-smoke">
              A validar preços…
            </p>
          )}
        </div>

        {!empty && summary && (
          <footer className="border-t border-bone/10 px-6 py-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-smoke">Subtotal</dt>
                <dd className="technical text-bone">{formatMZNDetailed(summary.pricing.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-smoke">Entrega (estimada)</dt>
                <dd className={clsx("technical", summary.pricing.shipping === 0 ? "text-ok" : "text-bone")}>
                  {summary.pricing.shipping === 0 ? "a confirmar" : formatMZNDetailed(summary.pricing.shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-bone/10 pt-2">
                <dt className="text-bone">Total estimado</dt>
                <dd className="technical text-base text-bone">
                  {formatMZNDetailed(summary.pricing.total)}
                </dd>
              </div>
            </dl>

            {summary.pricing.subtotal < summary.pricing.freeShippingThreshold &&
              summary.pricing.freeShippingThreshold > 0 && (
                <p className="mt-3 text-[0.6875rem] leading-snug text-smoke">
                  Faltam{" "}
                  {formatMZNDetailed(summary.pricing.freeShippingThreshold - summary.pricing.subtotal)} para
                  entrega gratuita.
                </p>
              )}

            <ButtonLink href="/carrinho" onClick={closeCart} block size="lg" className="mt-4">
              Rever pedido
            </ButtonLink>
            <Button onClick={closeCart} variant="ghost" size="sm" block className="mt-2">
              Continuar a explorar
            </Button>
          </footer>
        )}
      </aside>
    </div>
  );
}
