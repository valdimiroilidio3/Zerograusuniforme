"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";
import { formatMZNDetailed } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { WhatsAppIcon } from "@/components/ui/marks";
import type { CartSummary } from "@/lib/types";

interface OrderResponse {
  reference: string;
  url: string;
  message: string;
  cart: CartSummary;
}

/**
 * Checkout: the ONLY place an order intent is created.
 *
 * Flow
 *  1. user fills optional delivery details
 *  2. POST /api/orders re-prices everything server-side and records the intent
 *  3. we render the exact message and expose the wa.me link
 *  4. the user presses send inside WhatsApp — we never claim it was sent
 */
export function CartReview({ whatsappConfigured }: { whatsappConfigured: boolean }) {
  const { summary, isLoading, setQuantity, removeItem, clearCart, error: cartError } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const lines = summary?.lines ?? [];
  const hasIssues = (summary?.issues.length ?? 0) > 0 || lines.some((line) => line.issue);

  async function prepareOrder() {
    if (!summary || lines.length === 0) return;
    setSubmitting(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            quantity: line.quantity,
          })),
          customerName: customerName || undefined,
          city: city || undefined,
          notes: notes || undefined,
        }),
      });

      const payload = (await response.json()) as OrderResponse & { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Não foi possível preparar o pedido.");
        return;
      }
      setOrder(payload);
    } catch {
      setError("Falha de rede. Verifique a ligação e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  // After the intent exists, we show a confirmation surface instead of the form.
  if (order) {
    return (
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="rounded-sm border border-ice/25 bg-ice/[0.04] p-6">
            <p className="label !text-ice/80">Pedido preparado</p>
            <h2 className="mt-2 text-2xl tracking-[-0.02em] text-bone">Ref. {order.reference}</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              A mensagem já está criada. Abra o WhatsApp, verifique o texto e pressione enviar. O
              pedido fica <strong className="text-bone">pendente</strong> até a loja responder.
            </p>

            <a
              href={order.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-sm bg-[#25D366] px-6 text-sm font-semibold text-[#062012] transition-colors hover:bg-[#20bd5a]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Abrir WhatsApp e enviar
            </a>

            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(order.message);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
              className="technical mt-3 w-full rounded-sm border border-bone/15 py-2.5 text-[0.625rem] uppercase tracking-[0.14em] text-mist transition-colors hover:border-bone/35 hover:text-bone"
            >
              {copied ? "mensagem copiada" : "copiar mensagem"}
            </button>

            <Link
              href="/catalogo"
              className="technical mt-4 block text-center text-[0.625rem] uppercase tracking-[0.14em] text-smoke underline-offset-4 hover:text-bone hover:underline"
            >
              continuar a explorar
            </Link>
          </div>

          <details className="mt-6 rounded-sm border border-bone/12 bg-carbon">
            <summary className="cursor-pointer px-5 py-4 text-sm text-mist">
              Ver a mensagem exacta que será enviada
            </summary>
            <pre className="overflow-x-auto whitespace-pre-wrap border-t border-bone/10 px-5 py-4 font-mono text-[0.75rem] leading-relaxed text-smoke">
              {order.message}
            </pre>
          </details>
        </div>

        <div>
          <h2 className="label">Resumo</h2>
          <dl className="mt-4 space-y-3 border-t border-bone/10 pt-4 text-sm">
            {order.cart.lines.map((line) => (
              <div key={line.key} className="flex justify-between gap-4">
                <dt className="text-mist">
                  {line.quantity} × {line.name}
                  {(line.size || line.color) && (
                    <span className="technical block text-[0.625rem] uppercase tracking-[0.1em] text-smoke">
                      {[line.size, line.color].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </dt>
                <dd className="technical shrink-0 text-bone">{formatMZNDetailed(line.lineTotal)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 space-y-2 border-t border-bone/10 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-smoke">Subtotal</span>
              <span className="technical text-bone">{formatMZNDetailed(order.cart.pricing.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-smoke">Entrega (estimada)</span>
              <span className="technical text-bone">
                {order.cart.pricing.shipping === 0
                  ? "a confirmar"
                  : formatMZNDetailed(order.cart.pricing.shipping)}
              </span>
            </div>
            <div className="flex justify-between border-t border-bone/10 pt-2 text-base">
              <span className="text-bone">Total estimado</span>
              <span className="technical text-bone">{formatMZNDetailed(order.cart.pricing.total)}</span>
            </div>
          </div>
          <p className="mt-4 text-[0.6875rem] leading-relaxed text-smoke">
            Os valores são estimativas em MZN e podem variar após confirmação de stock e entrega pela
            loja.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-6"
            onClick={() => {
              clearCart();
              setOrder(null);
            }}
          >
            Esvaziar carrinho
          </Button>
        </div>
      </div>
    );
  }

  /* ------------------------------ empty state ---------------------------- */
  if (!isLoading && lines.length === 0) {
    return (
      <div className="mt-16 flex flex-col items-start gap-4 rounded-sm border border-bone/12 bg-carbon px-8 py-16">
        <h2 className="text-2xl tracking-[-0.02em] text-bone">O carrinho está vazio</h2>
        <p className="max-w-[44ch] text-sm leading-relaxed text-smoke">
          Explore o catálogo, escolha tamanho e cor, e adicione artigos. Poderá rever tudo antes de
          enviar o pedido à loja.
        </p>
        <Link
          href="/catalogo"
          className="technical text-[0.625rem] uppercase tracking-[0.14em] text-ice hover:underline"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
      {/* ------------------------------- lines ------------------------------- */}
      <div>
        {cartError && (
          <p role="alert" className="mb-6 border border-ember/30 bg-ember/[0.06] px-4 py-3 text-sm text-ember">
            {cartError}
          </p>
        )}

        {summary?.issues.map((issue) => (
          <p
            key={issue.key + issue.message}
            role="status"
            className="mb-3 border border-warn/30 bg-warn/[0.06] px-4 py-2.5 text-xs text-warn"
          >
            {issue.message}
          </p>
        ))}

        <ul className="divide-y divide-bone/[0.08] border-y border-bone/[0.08]">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-5 py-6">
              <Link
                href={`/produto/${line.slug}`}
                className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xs bg-graphite"
              >
                {line.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={line.image} alt={line.name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[0.625rem] text-smoke">
                    s/ imagem
                  </span>
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link href={`/produto/${line.slug}`} className="text-[0.9375rem] text-bone hover:underline">
                      {line.name}
                    </Link>
                    <p className="technical mt-1 text-[0.625rem] uppercase tracking-[0.12em] text-smoke">
                      Ref. {line.sku}
                      {line.size ? ` · ${line.size}` : ""}
                      {line.color ? ` · ${line.color}` : ""}
                    </p>
                    {line.issue && <p className="mt-1 text-xs text-ember">{line.issue}</p>}
                    {line.isDemo && (
                      <p className="technical mt-1 text-[0.5625rem] uppercase tracking-[0.12em] text-warn/80">
                        artigo de demonstração
                      </p>
                    )}
                  </div>
                  <p className="technical shrink-0 text-sm text-bone">{formatMZNDetailed(line.lineTotal)}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-xs border border-bone/15">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity({ productId: line.productId, variantId: line.variantId }, line.quantity - 1)
                      }
                      className="grid h-9 w-9 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone"
                      aria-label={`Diminuir quantidade de ${line.name}`}
                    >
                      −
                    </button>
                    <span className="technical w-9 text-center text-xs">{line.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity({ productId: line.productId, variantId: line.variantId }, line.quantity + 1)
                      }
                      className="grid h-9 w-9 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone"
                      aria-label={`Aumentar quantidade de ${line.name}`}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem({ productId: line.productId, variantId: line.variantId })}
                    className="technical text-[0.625rem] uppercase tracking-[0.12em] text-smoke underline-offset-4 transition-colors hover:text-ember hover:underline"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <Link
          href="/catalogo"
          className="technical mt-6 inline-flex items-center gap-2 text-[0.625rem] uppercase tracking-[0.14em] text-smoke transition-colors hover:text-bone"
        >
          ← Continuar a explorar
        </Link>
      </div>

      {/* ------------------------------- summary ----------------------------- */}
      <aside aria-labelledby="summary-title">
        <div className="rounded-sm border border-bone/12 bg-carbon p-6">
          <h2 id="summary-title" className="label">
            Total estimado
          </h2>

          {summary ? (
            <>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-smoke">Subtotal</dt>
                  <dd className="technical text-bone">{formatMZNDetailed(summary.pricing.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-smoke">Entrega (estimada)</dt>
                  <dd className="technical text-bone">
                    {summary.pricing.shipping === 0
                      ? "a confirmar"
                      : formatMZNDetailed(summary.pricing.shipping)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-bone/10 pt-2.5 text-base">
                  <dt className="text-bone">Total</dt>
                  <dd className="technical text-bone">{formatMZNDetailed(summary.pricing.total)}</dd>
                </div>
              </dl>

              <p className="mt-3 text-[0.6875rem] leading-relaxed text-smoke">
                Valores em MZN, calculados no servidor. A entrega é confirmada pela loja.
              </p>
            </>
          ) : (
            <div className="mt-4 space-y-2">
              <div className="skeleton h-4 w-full rounded-xs" />
              <div className="skeleton h-4 w-2/3 rounded-xs" />
              <div className="skeleton h-5 w-1/2 rounded-xs" />
            </div>
          )}
        </div>

        <div className="mt-6 space-y-4">
          <Field label="Nome (opcional)" htmlFor="customer-name">
            <TextInput
              id="customer-name"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Nome para a mensagem"
              maxLength={80}
              autoComplete="name"
            />
          </Field>

          <Field label="Cidade / local de entrega (opcional)" htmlFor="customer-city">
            <TextInput
              id="customer-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Ex.: Maputo, Matola…"
              maxLength={80}
              autoComplete="address-level2"
            />
          </Field>

          <Field label="Observações (opcional)" htmlFor="customer-notes">
            <TextArea
              id="customer-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Quantidades por equipa, prazo, personalização…"
              maxLength={600}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="mt-4 border border-ember/30 bg-ember/[0.06] px-4 py-3 text-sm text-ember">
            {error}
          </p>
        )}

        {!whatsappConfigured && (
          <p role="status" className="mt-4 border border-warn/30 bg-warn/[0.06] px-4 py-3 text-xs text-warn">
            O número de WhatsApp da loja ainda não está configurado. O pedido não pode ser gerado
            até a loja definir o número oficial.
          </p>
        )}

        <Button
          type="button"
          size="lg"
          block
          className="mt-5"
          onClick={prepareOrder}
          disabled={submitting || isLoading || lines.length === 0 || hasIssues || !whatsappConfigured}
          aria-busy={submitting}
        >
          {submitting ? (
            "A validar pedido…"
          ) : (
            <>
              <WhatsAppIcon />
              Preparar pedido no WhatsApp
            </>
          )}
        </Button>

        <p className="mt-3 text-[0.6875rem] leading-relaxed text-smoke">
          Nada é enviado automaticamente. Vai receber a mensagem pronta para rever e enviar.
        </p>
      </aside>
    </div>
  );
}
