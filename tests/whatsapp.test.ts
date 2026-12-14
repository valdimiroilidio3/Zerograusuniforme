import { describe, expect, it } from "vitest";
import { buildWhatsAppMessage, buildWhatsAppUrl, makeOrderRef } from "@/lib/whatsapp";
import type { CartSummary } from "@/lib/types";

function cartFixture(overrides: Partial<CartSummary> = {}): CartSummary {
  return {
    lines: [
      {
        key: "prd_a::var_1",
        productId: "prd_a",
        variantId: "var_1",
        sku: "ZG-CMC-01-001",
        name: "Camisa de Uniforme Manga Curta",
        slug: "camisa-manga-curta",
        image: "/api/uploads/x.webp",
        size: "8",
        color: "Branco",
        quantity: 2,
        unitPrice: 245000,
        lineTotal: 490000,
        inStock: true,
        isDemo: true,
      },
    ],
    pricing: {
      subtotal: 490000,
      shipping: 25000,
      shippingWaived: false,
      total: 515000,
      freeShippingThreshold: 500000,
    },
    itemCount: 2,
    issues: [],
    ...overrides,
  };
}

describe("whatsapp message", () => {
  it("contains every field the store needs to act on the order", () => {
    const message = buildWhatsAppMessage({ cart: cartFixture(), orderRef: "ZG-261213-AB12" });
    expect(message).toContain("ZERO GRAUS");
    expect(message).toContain("ZG-261213-AB12");
    expect(message).toContain("Camisa de Uniforme Manga Curta");
    expect(message).toContain("ZG-CMC-01-001");
    // Size and colour share one line, separated by a middot.
    expect(message).toContain("Tamanho: 8 anos · Cor: Branco");
    // The chat formatter uses plain spaces so WhatsApp never collapses them.
    expect(message).toContain("2 × 2 450,00 MT = 4 900,00 MT");
    expect(message).toContain("Subtotal: 4 900,00 MT");
    expect(message).toContain("Total estimado: *5 150,00 MT*");
  });

  it("never asserts that the order is confirmed", () => {
    const message = buildWhatsAppMessage({ cart: cartFixture(), orderRef: "ZG-261213-AB12" });
    expect(message.toLowerCase()).not.toContain("encomenda confirmada");
    expect(message.toLowerCase()).not.toContain("pedido confirmado");
    expect(message.toLowerCase()).not.toContain("pago");
    expect(message).toMatch(/pendentes de validação/);
  });

  it("never quotes a zero delivery fee as a price", () => {
    const freeCart = cartFixture({
      pricing: { subtotal: 600000, shipping: 0, shippingWaived: true, total: 600000, freeShippingThreshold: 500000 },
    });
    const message = buildWhatsAppMessage({ cart: freeCart, orderRef: "ZG-261213-CD34" });
    expect(message).not.toContain("Entrega (estimada): 0");
    // A waived fee is stated as free, with the rule that waived it — not left
    // ambiguous, which is what "a confirmar" implied before.
    expect(message).toContain("Entrega: gratuita");
  });

  it("includes optional customer detail only when provided", () => {
    const without = buildWhatsAppMessage({ cart: cartFixture(), orderRef: "ZG-1" });
    expect(without).not.toContain("*CLIENTE*");

    const withDetail = buildWhatsAppMessage({
      cart: cartFixture(),
      orderRef: "ZG-1",
      customerName: "Ana Silva",
      city: "Matola",
      notes: "Preciso de 10 peças iguais.",
    });
    expect(withDetail).toContain("Nome: Ana Silva");
    expect(withDetail).toContain("Cidade/entrega: Matola");
    expect(withDetail).toContain("Preciso de 10 peças iguais.");
  });

  it("handles a multi-line order and keeps numbering", () => {
    const base = cartFixture();
    const cart = cartFixture({
      lines: [
        base.lines[0],
        { ...base.lines[0], key: "b", productId: "prd_b", sku: "ZG-POL-04-002", name: "Polo de Uniforme", quantity: 1, unitPrice: 165000, lineTotal: 165000, size: "10", color: "Azul-marinho" },
        { ...base.lines[0], key: "c", productId: "prd_c", sku: "ZG-BON-18-001", name: "Boné Escolar", quantity: 3, unitPrice: 95000, lineTotal: 285000, size: "Único", color: null },
      ],
      pricing: { subtotal: 940000, shipping: 0, shippingWaived: true, total: 940000, freeShippingThreshold: 500000 },
      itemCount: 6,
    });
    const message = buildWhatsAppMessage({ cart, orderRef: "ZG-261213-EF56" });
    expect(message).toContain("1. Camisa de Uniforme Manga Curta");
    expect(message).toContain("2. Polo de Uniforme");
    expect(message).toContain("3. Boné Escolar");
    expect(message).not.toContain("Cor: null");
  });
});

describe("whatsapp url", () => {
  it("builds an official wa.me link and encodes the message exactly once", () => {
    const message = buildWhatsAppMessage({ cart: cartFixture(), orderRef: "ZG-261213-AB12" });
    const url = buildWhatsAppUrl("258840000000", message);
    expect(url).not.toBeNull();
    expect(url!.startsWith("https://wa.me/258840000000?text=")).toBe(true);

    const encoded = url!.split("text=")[1];
    // Decoding returns the original message byte-for-byte (no double encoding).
    expect(decodeURIComponent(encoded)).toBe(message);
    // Characters that break the query string must be percent-encoded.
    expect(encoded).not.toContain("*");
    expect(encoded).not.toContain("\n");
    expect(encoded).not.toContain("&");
  });

  it("refuses to build a link from an invalid number", () => {
    expect(buildWhatsAppUrl("", "hi")).toBeNull();
    expect(buildWhatsAppUrl("123", "hi")).toBeNull();
    expect(buildWhatsAppUrl("+258 84 000 0000 ext", "hi")).toBeNull();
    expect(buildWhatsAppUrl("abc", "hi")).toBeNull();
  });

  it("normalises a number that contains formatting characters", () => {
    const url = buildWhatsAppUrl("+258 84 000 0000", "hi");
    expect(url).toBe("https://wa.me/258840000000?text=hi");
  });
});

describe("order reference", () => {
  it("is short, dated and human-transcribable", () => {
    const ref = makeOrderRef(new Date("2026-12-13T10:00:00Z"));
    expect(ref).toMatch(/^ZG-261213-[A-Z0-9]{4}$/);
  });

  it("is not sequential across calls", () => {
    const refs = new Set(Array.from({ length: 50 }, () => makeOrderRef()));
    expect(refs.size).toBeGreaterThan(40);
  });
});

describe("shipping line", () => {
  function message(pricing: CartSummary["pricing"]): string {
    return buildWhatsAppMessage({
      cart: cartFixture({ pricing }),
      orderRef: "ZG-261213-ABCD",
    });
  }

  it("says delivery is free, and why, when the threshold waives it", () => {
    const text = message({
      subtotal: 600000,
      shipping: 0,
      shippingWaived: true,
      total: 600000,
      freeShippingThreshold: 500000,
    });
    expect(text).toContain("Entrega: gratuita");
    expect(text).toContain("5 000,00 MT");
    expect(text).not.toContain("a confirmar");
  });

  it("prices delivery when it is charged", () => {
    const text = message({
      subtotal: 100000,
      shipping: 25000,
      shippingWaived: false,
      total: 125000,
      freeShippingThreshold: 500000,
    });
    expect(text).toContain("Entrega (estimada): 250,00 MT");
  });

  it("flags delivery as unknown when the price is genuinely zero", () => {
    const text = message({
      subtotal: 100000,
      shipping: 0,
      shippingWaived: false,
      total: 100000,
      freeShippingThreshold: 500000,
    });
    expect(text).toContain("a confirmar com a loja");
  });
});
