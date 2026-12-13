import "server-only";
import { multiply, sum } from "@/lib/money";
import { resolveCartLines } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { CART_LIMITS } from "@/lib/constants";
import type { CartLine, CartPricing, CartSummary } from "@/lib/types";
import type { CartRequestBody } from "@/lib/validation";

/**
 * The single source of truth for cart pricing.
 *
 * Input lines carry ids + quantities only. Prices, names, availability and
 * variants are re-read from the database on every call. A tampered client can
 * change *what* it asks for, never *what it costs*.
 */
export function priceCart(input: CartRequestBody): CartSummary {
  const settings = getSettings();

  // Collapse duplicate (product, variant) pairs sent by the client so the same
  // item cannot be counted twice with divergent prices.
  const merged = new Map<string, { productId: string; variantId: string | null; quantity: number }>();
  const issues: CartSummary["issues"] = [];

  for (const line of input.lines) {
    const key = `${line.productId}::${line.variantId ?? ""}`;
    const existing = merged.get(key);
    if (existing) {
      const quantity = Math.min(
        existing.quantity + line.quantity,
        CART_LIMITS.maxQuantityPerLine,
      );
      if (existing.quantity + line.quantity > CART_LIMITS.maxQuantityPerLine) {
        issues.push({
          key,
          message: `Quantidade máxima por artigo: ${CART_LIMITS.maxQuantityPerLine}.`,
        });
      }
      existing.quantity = quantity;
    } else {
      merged.set(key, { ...line });
    }
  }

  const { resolved, errors } = resolveCartLines([...merged.values()]);
  for (const message of errors) issues.push({ key: "resolve", message });

  const lines: CartLine[] = resolved.map(({ product, variant, unitPrice }) => {
    const quantity = Math.min(
      merged.get(`${product.id}::${variant?.id ?? ""}`)?.quantity ?? 1,
      CART_LIMITS.maxQuantityPerLine,
    );
    return {
      key: `${product.id}::${variant?.id ?? ""}`,
      productId: product.id,
      variantId: variant?.id ?? null,
      sku: variant?.sku ?? product.sku,
      name: product.name,
      slug: product.slug,
      image: product.primaryImage,
      size: variant?.size ?? null,
      color: variant?.color ?? null,
      quantity,
      unitPrice,
      lineTotal: multiply(unitPrice, quantity),
      inStock: variant ? variant.isAvailable : product.variants.every((v) => v.isAvailable),
      isDemo: product.isDemo,
      issue: variant && !variant.isAvailable ? "Esgotado" : undefined,
    };
  });

  const subtotal = lines.length > 0 ? sum(lines.map((line) => line.lineTotal)) : 0;
  const shippingWaived =
    subtotal >= settings.freeShippingThresholdCents && settings.freeShippingThresholdCents > 0;
  const shipping = subtotal === 0 ? 0 : shippingWaived ? 0 : settings.shippingFlatCents;

  const pricing: CartPricing = {
    subtotal,
    shipping,
    shippingWaived,
    total: subtotal + shipping,
    freeShippingThreshold: settings.freeShippingThresholdCents,
  };

  return {
    lines,
    pricing,
    itemCount: lines.reduce((acc, line) => acc + line.quantity, 0),
    issues,
  };
}
