import { formatMZNChat } from "./money";
import { labelSize } from "./sort-sizes";
import { STORE } from "./constants";
import type { CartSummary } from "./types";

export interface WhatsAppOrderInput {
  cart: CartSummary;
  orderRef: string;
  customerName?: string;
  city?: string;
  notes?: string;
  intro?: string;
  storeName?: string;
  storeUrl?: string;
}

/**
 * Builds the human-readable order message. Pure function so it can be unit
 * tested and previewed in the UI before opening WhatsApp.
 *
 * Contract: this message is a *consultation request*, never a confirmation.
 * The wording never claims the order is placed or paid.
 */
export function buildWhatsAppMessage(input: WhatsAppOrderInput): string {
  const { cart } = input;
  const storeName = input.storeName ?? `${STORE.name} ${STORE.legalDescriptor}`;
  const blocks: string[] = [];

  blocks.push(`*${storeName}*`);
  blocks.push(
    input.intro ??
      "Olá! Gostaria de consultar a disponibilidade dos seguintes artigos:",
  );
  blocks.push(`Pedido: *${input.orderRef}*`);

  blocks.push("");
  blocks.push("*ARTIGOS*");
  for (const [index, line] of cart.lines.entries()) {
    // Size goes to the shop floor, where "8" alone is ambiguous on a children's
    // uniform: eight years or size eight? The unit travels with the number.
    const variantParts = [
      line.size ? `Tamanho: ${labelSize(line.size)}` : null,
      line.color ? `Cor: ${line.color}` : null,
    ]
      .filter(Boolean)
      .join(" · ");
    blocks.push(
      `${index + 1}. ${line.name} (Ref. ${line.sku})${variantParts ? ` — ${variantParts}` : ""}`,
    );
    blocks.push(
      `   ${line.quantity} × ${formatMZNChat(line.unitPrice)} = ${formatMZNChat(line.lineTotal)}`,
    );
  }

  blocks.push("");
  blocks.push("*RESUMO (estimativa)*");
  blocks.push(`Subtotal: ${formatMZNChat(cart.pricing.subtotal)}`);
  // Three distinct cases: waived by policy, priced, and genuinely unknown.
  // Saying "a confirmar" for a waived delivery reads like a gap in the shop's
  // answer, and hides the reason the total did not move.
  if (cart.pricing.shippingWaived) {
    blocks.push(
      `Entrega: gratuita (acima de ${formatMZNChat(cart.pricing.freeShippingThreshold)})`,
    );
  } else if (cart.pricing.shipping > 0) {
    blocks.push(`Entrega (estimada): ${formatMZNChat(cart.pricing.shipping)}`);
  } else {
    blocks.push("Entrega: a confirmar com a loja");
  }
  blocks.push(`Total estimado: *${formatMZNChat(cart.pricing.total)}*`);

  const details: string[] = [];
  if (input.customerName) details.push(`Nome: ${input.customerName}`);
  if (input.city) details.push(`Cidade/entrega: ${input.city}`);
  if (details.length > 0) {
    blocks.push("");
    blocks.push("*CLIENTE*");
    blocks.push(...details);
  }

  if (input.notes) {
    blocks.push("");
    blocks.push("*OBSERVAÇÕES*");
    blocks.push(input.notes);
  }

  blocks.push("");
  blocks.push(
    "Preços em MZN: valores de referência, ainda pendentes de validação pela loja. Este pedido só fica fechado quando a loja responder. Obrigado!",
  );
  if (input.storeUrl) blocks.push(input.storeUrl);

  return blocks.join("\n");
}

/**
 * Builds the official wa.me deep link.
 *
 * The message is encoded exactly once. encodeURIComponent deliberately leaves
 * `*`, `'`, `(` and `)` unescaped (they are RFC 3986 sub-delims), so we escape
 * `*` ourselves: WhatsApp uses it as the bold marker and some clients/filters
 * mishandle a raw asterisk in a query string.
 */
export function buildWhatsAppUrl(number: string, message: string): string | null {
  const trimmed = number.trim();
  // Reject if the input contains anything that is not part of a phone number;
  // silently stripping could turn a typo into a different valid number.
  if (!/^\+?[\d\s()-]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (!/^\d{9,15}$/.test(digits)) return null;
  const encoded = encodeURIComponent(message).replace(/\*/g, "%2A");
  return `https://wa.me/${digits}?text=${encoded}`;
}

/** Short, human-readable, non-guessable-enough order reference. */
export function makeOrderRef(now = new Date()): string {
  const y = now.getUTCFullYear().toString().slice(2);
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ZG-${y}${m}${d}-${rand}`;
}
