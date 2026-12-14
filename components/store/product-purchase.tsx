"use client";

import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { useCart } from "./cart-provider";
import { useProductColour } from "./product-colour";
import { Button } from "@/components/ui/button";
import { formatMZNDetailed } from "@/lib/money";
import { CART_LIMITS } from "@/lib/constants";
import { labelSize, sortSizes } from "@/lib/sort-sizes";

export interface PurchaseVariant {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  /** Garment type for this colourway, when the colour changes what it is. */
  type?: string | null;
  isAvailable: boolean;
  stockQuantity: number | null;
  priceOverride: number | null;
}

/**
 * Variant + quantity selection.
 *
 * Resolution rules (mirrored by the server in resolveCartLines):
 *  - if no size/colour is defined → single implicit variant
 *  - a size+colour pair that does not exist is not selectable
 *  - unavailable combinations are visibly disabled, never silently ignored
 *
 * The button remains disabled until a real, in-DB variant is selected, so the
 * cart can never receive an id the server won't resolve.
 */
export function ProductPurchase({
  productId,
  basePrice,
  variants,
  soldOut,
}: {
  productId: string;
  basePrice: number;
  variants: PurchaseVariant[];
  soldOut: boolean;
}) {
  const { addItem } = useCart();

  const sizes = useMemo(
    () =>
      sortSizes([...new Set(variants.map((v) => v.size).filter((s): s is string => Boolean(s)))]),
    [variants],
  );
  const colors = useMemo(
    () => [...new Set(variants.map((v) => v.color).filter((c): c is string => Boolean(c)))],
    [variants],
  );

  /*
   * Colour is shared with the gallery — picking a swatch must change the
   * photograph above it — so it lives in a context. Size is local: nothing
   * above the picker depends on it.
   */
  const selection = useProductColour();
  const color = selection?.colour ?? (colors.length === 1 ? colors[0] : null);
  const setColor = (next: string | null) => selection?.setColour(next);

  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const hasChoices = sizes.length > 0 || colors.length > 0;

  const selected = useMemo(() => {
    if (!hasChoices) return variants[0] ?? null;
    if (sizes.length > 0 && !size) return null;
    if (colors.length > 0 && !color) return null;
    return (
      variants.find(
        (v) =>
          (sizes.length === 0 || v.size === size) && (colors.length === 0 || v.color === color),
      ) ?? null
    );
  }, [variants, size, color, sizes.length, colors.length, hasChoices]);

  const unitPrice = selected?.priceOverride ?? basePrice;
  const unavailable = !selected || !selected.isAvailable || soldOut;
  const needsChoice = hasChoices && !selected;

  const isCombinationDisabled = (candidateSize: string | null, candidateColor: string | null) =>
    !variants.some(
      (v) =>
        (candidateSize === null || v.size === candidateSize) &&
        (candidateColor === null || v.color === candidateColor) &&
        v.isAvailable,
    );

  const handleAdd = () => {
    if (!selected || unavailable) return;
    addItem({ productId, variantId: hasChoices ? selected.id : null, quantity });
    setFeedback(
      `${quantity} × ${selected.size ? labelSize(selected.size) : ""} ${selected.color ?? ""} adicionado ao carrinho`,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {colors.length > 0 && (
        <fieldset>
          <legend className="label mb-2">
            Cor
            {color && <span className="ml-2 text-mist normal-case tracking-normal">{color}</span>}
            {selected?.type && (
              <span className="ml-2 text-smoke normal-case tracking-normal">· {selected.type}</span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((option) => {
              const hex = variants.find((v) => v.color === option)?.colorHex;
              const disabled = isCombinationDisabled(size, option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setColor(option);
                    setFeedback(null);
                  }}
                  disabled={disabled}
                  aria-pressed={color === option}
                  aria-label={`${option}${disabled ? " (indisponível)" : ""}`}
                  className={clsx(
                    "relative grid h-10 w-10 place-items-center rounded-full border transition-all",
                    color === option
                      ? "border-bone ring-1 ring-bone/40 ring-offset-2 ring-offset-ink"
                      : "border-bone/25 hover:border-bone/60",
                    disabled && "cursor-not-allowed opacity-30",
                  )}
                >
                  <span
                    aria-hidden
                    className="h-7 w-7 rounded-full"
                    style={{ backgroundColor: hex ?? "#8b8b93" }}
                  />
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="label mb-2">Tamanho</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((option) => {
              const disabled = isCombinationDisabled(option, color);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setSize(option);
                    setFeedback(null);
                  }}
                  disabled={disabled}
                  aria-pressed={size === option}
                  className={clsx(
                    "technical grid h-11 min-w-11 place-items-center rounded-xs border px-3 text-[0.75rem] transition-colors",
                    size === option
                      ? "border-bone bg-bone text-ink"
                      : "border-bone/20 text-mist hover:border-bone/50 hover:text-bone",
                    disabled && "cursor-not-allowed border-bone/[0.06] text-smoke/30 line-through hover:border-bone/[0.06]",
                  )}
                >
                  {labelSize(option)}
                </button>
              );
            })}
          </div>
          {needsChoice && (
            <p className="mt-2 text-[0.6875rem] text-smoke">Selecione um tamanho para continuar.</p>
          )}
        </fieldset>
      )}

      <div className="flex items-end gap-4">
        <div>
          <label htmlFor="quantity" className="label mb-2 block">
            Quantidade
          </label>
          <div className="inline-flex items-center rounded-xs border border-bone/15">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="grid h-11 w-11 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone disabled:opacity-30"
              disabled={quantity <= 1}
              aria-label="Diminuir quantidade"
            >
              −
            </button>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min={1}
              max={CART_LIMITS.maxQuantityPerLine}
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (Number.isFinite(next)) {
                  setQuantity(Math.max(1, Math.min(next, CART_LIMITS.maxQuantityPerLine)));
                }
              }}
              className="technical h-11 w-12 border-0 bg-transparent text-center text-sm text-bone focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(CART_LIMITS.maxQuantityPerLine, q + 1))}
              className="grid h-11 w-11 place-items-center text-mist transition-colors hover:bg-bone/[0.08] hover:text-bone disabled:opacity-30"
              disabled={quantity >= CART_LIMITS.maxQuantityPerLine}
              aria-label="Aumentar quantidade"
            >
              +
            </button>
          </div>
        </div>

        <div className="pb-2">
          <p className="technical text-sm text-bone">{formatMZNDetailed(unitPrice * quantity)}</p>
          <p className="technical text-[0.5625rem] uppercase tracking-[0.12em] text-smoke">
            {quantity} × {formatMZNDetailed(unitPrice)}
          </p>
        </div>
      </div>

      <div>
        <Button
          type="button"
          size="lg"
          block
          onClick={handleAdd}
          disabled={unavailable}
          aria-describedby="purchase-note"
        >
          {soldOut ? "Esgotado" : needsChoice ? "Selecione as opções" : "Adicionar ao carrinho"}
        </Button>
        <p id="purchase-note" className="mt-3 text-[0.6875rem] leading-snug text-smoke">
          {soldOut
            ? "Este artigo está temporariamente indisponível. Consulte a loja para reposição."
            : "Adicionar ao carrinho não reserva stock. O pedido é confirmado pela loja no WhatsApp."}
        </p>
        <div aria-live="polite" className="min-h-5">
          {feedback && <p className="mt-2 text-[0.6875rem] text-ok">{feedback}</p>}
        </div>
      </div>
    </div>
  );
}
