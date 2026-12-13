/**
 * Cart pipeline against a REAL SQLite database.
 *
 * These tests exercise the server path the browser actually uses:
 *   resolveCartLines → priceCart → (settings) → totals
 *
 * They run against a throwaway database seeded inline, so they never touch
 * storage/zerograus.db and can run in CI.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TMP_DB = path.join(os.tmpdir(), `zg-test-${process.pid}.db`);
process.env.ZG_DB_PATH = TMP_DB;

// Imported after ZG_DB_PATH is set so lib/db picks up the temp file.
const { getDb, closeDb, run, many } = await import("@/lib/db");
const { priceCart } = await import("@/lib/cart");
const { getProductById, queryCatalog, resolveCartLines } = await import("@/lib/repo/catalog");
const { cartRequestSchema } = await import("@/lib/validation");
const { createProduct, setProductStatus, hasPublishedDemoProducts } = await import(
  "@/lib/repo/products"
);

const PRODUCT_A = "prd_test_a";
const VARIANT_A_M = "var_test_a_m";
const VARIANT_A_SOLD = "var_test_a_sold";
const PRODUCT_NO_VARIANTS = "prd_test_b";
const PRODUCT_DRAFT = "prd_test_c";

beforeAll(() => {
  if (fs.existsSync(TMP_DB)) fs.unlinkSync(TMP_DB);
  getDb();

  const now = new Date().toISOString();
  run(
    `INSERT INTO categories (id, name, slug, description, sort_order, is_active)
     VALUES ('cat_test','Testes','testes','',1,1)`,
  );
  const insertProduct = `INSERT INTO products
    (id, sku, name, slug, description, category_id, base_price, currency, primary_image,
     status, sort_order, is_demo, data_source, created_at, updated_at)
    VALUES (?,?,?,?,?,'cat_test',?,'MZN',NULL,?,0,1,'test',?,?)`;
  run(insertProduct, PRODUCT_A, "TST-A", "Artigo A", "artigo-a", "desc", 245000, "published", now, now);
  run(insertProduct, PRODUCT_NO_VARIANTS, "TST-B", "Artigo B", "artigo-b", "", 100000, "published", now, now);
  run(insertProduct, PRODUCT_DRAFT, "TST-C", "Artigo C", "artigo-c", "", 50000, "draft", now, now);

  run(
    `INSERT INTO product_variants (id, product_id, sku, size, color, color_hex, price_override, stock_quantity, is_available, sort_order)
     VALUES (?,?,?,?,?,?,?,NULL,?,?)`,
    VARIANT_A_M, PRODUCT_A, "TST-A-001", "M", "Preto", "#111111", null, 1, 0,
  );
  run(
    `INSERT INTO product_variants (id, product_id, sku, size, color, color_hex, price_override, stock_quantity, is_available, sort_order)
     VALUES (?,?,?,?,?,?,?,NULL,?,?)`,
    VARIANT_A_SOLD, PRODUCT_A, "TST-A-002", "L", "Preto", "#111111", 260000, 0, 1,
  );
});

afterAll(() => {
  closeDb();
  for (const suffix of ["", "-wal", "-shm"]) {
    const file = `${TMP_DB}${suffix}`;
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
});

describe("catalog queries", () => {
  it("hides draft products from the storefront", () => {
    const result = queryCatalog({
      q: "",
      category: null,
      sort: "newest",
      page: 1,
      sizes: [],
      inStockOnly: false,
    });
    expect(result.items.map((i) => i.sku)).not.toContain("TST-C");
    expect(result.total).toBe(2);
  });

  it("finds products by SKU fragment", () => {
    const result = queryCatalog({
      q: "TST-A",
      category: null,
      sort: "newest",
      page: 1,
      sizes: [],
      inStockOnly: false,
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].sku).toBe("TST-A");
  });

  it("does not treat LIKE wildcards in user input as operators", () => {
    const result = queryCatalog({
      q: "%",
      category: null,
      sort: "newest",
      page: 1,
      sizes: [],
      inStockOnly: false,
    });
    // A literal "%" matches nothing; without escaping it would match everything.
    expect(result.total).toBe(0);
  });

  it("clamps an out-of-range page instead of returning an empty grid", () => {
    const result = queryCatalog(
      { q: "", category: null, sort: "newest", page: 99, sizes: [], inStockOnly: false },
      1,
    );
    expect(result.page).toBe(2);
    expect(result.items).toHaveLength(1);
  });
});

describe("cart pricing", () => {
  it("prices a single line from the database, ignoring any client price", () => {
    const cart = priceCart({
      lines: [{ productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 3 }],
    });
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].unitPrice).toBe(245000);
    expect(cart.lines[0].lineTotal).toBe(735000);
    expect(cart.pricing.subtotal).toBe(735000);
    expect(cart.itemCount).toBe(3);
  });

  it("applies a variant price override when one exists", () => {
    const product = getProductById(PRODUCT_A);
    const soldVariant = product?.variants.find((v) => v.id === VARIANT_A_SOLD);
    expect(soldVariant?.priceOverride).toBe(260000);

    const cart = priceCart({
      lines: [{ productId: PRODUCT_A, variantId: VARIANT_A_SOLD, quantity: 2 }],
    });
    // Override wins over basePrice.
    expect(cart.lines[0].unitPrice).toBe(260000);
    // But the unavailable flag is surfaced, not silently sold.
    expect(cart.lines[0].issue).toBe("Esgotado");
  });

  it("merges duplicate lines and caps the quantity per article", () => {
    const cart = priceCart({
      lines: [
        { productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 5 },
        { productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 5 },
        { productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 999 },
      ],
    });
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].quantity).toBe(20); // CART_LIMITS.maxQuantityPerLine
    expect(cart.issues.some((i) => i.message.includes("Quantidade máxima"))).toBe(true);
  });

  it("drops products that are not purchasable instead of pricing them at zero", () => {
    const cart = priceCart({
      lines: [{ productId: PRODUCT_DRAFT, variantId: null, quantity: 1 }],
    });
    expect(cart.lines).toHaveLength(0);
    expect(cart.issues.length).toBeGreaterThan(0);
    expect(cart.pricing.subtotal).toBe(0);
  });

  it("requires a variant when the product defines sizes", () => {
    const cart = priceCart({
      lines: [{ productId: PRODUCT_A, variantId: null, quantity: 1 }],
    });
    expect(cart.lines).toHaveLength(0);
    expect(cart.issues.some((i) => i.message.includes("Selecione tamanho"))).toBe(true);
  });

  it("accepts a product with no variants at all", () => {
    const cart = priceCart({
      lines: [{ productId: PRODUCT_NO_VARIANTS, variantId: null, quantity: 2 }],
    });
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].unitPrice).toBe(100000);
    expect(cart.lines[0].lineTotal).toBe(200000);
  });

  it("never produces a total below the sum of its lines", () => {
    const cart = priceCart({
      lines: [
        { productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 2 },
        { productId: PRODUCT_NO_VARIANTS, variantId: null, quantity: 1 },
      ],
    });
    const lineSum = cart.lines.reduce((acc, l) => acc + l.lineTotal, 0);
    expect(cart.pricing.subtotal).toBe(lineSum);
    expect(cart.pricing.total).toBe(cart.pricing.subtotal + cart.pricing.shipping);
  });

  it("charges shipping below the threshold and waives it above", () => {
    const below = priceCart({
      lines: [{ productId: PRODUCT_NO_VARIANTS, variantId: null, quantity: 1 }],
    });
    const above = priceCart({
      lines: [{ productId: PRODUCT_NO_VARIANTS, variantId: null, quantity: 10 }],
    });
    expect(below.pricing.shippingWaived).toBe(false);
    expect(below.pricing.shipping).toBeGreaterThan(0);
    expect(above.pricing.shippingWaived).toBe(true);
    expect(above.pricing.shipping).toBe(0);
  });

  it("returns an empty, zeroed cart for an empty basket", () => {
    const cart = priceCart({ lines: [] });
    expect(cart.lines).toHaveLength(0);
    expect(cart.pricing.subtotal).toBe(0);
    expect(cart.pricing.shipping).toBe(0);
    expect(cart.pricing.total).toBe(0);
  });

  it("keeps integer cents everywhere (no floats in the response)", () => {
    const cart = priceCart({
      lines: [{ productId: PRODUCT_A, variantId: VARIANT_A_M, quantity: 7 }],
    });
    for (const value of [
      cart.lines[0].unitPrice,
      cart.lines[0].lineTotal,
      cart.pricing.subtotal,
      cart.pricing.shipping,
      cart.pricing.total,
    ]) {
      expect(Number.isInteger(value)).toBe(true);
    }
  });
});

describe("resolveCartLines", () => {
  it("reports a variant that does not belong to the product", () => {
    const { resolved, errors } = resolveCartLines([
      { productId: PRODUCT_A, variantId: VARIANT_A_SOLD.replace("sold", "xxxx"), quantity: 1 },
    ]);
    expect(resolved).toHaveLength(0);
    expect(errors[0]).toContain("Variante indisponível");
  });

  it("reports an unknown product with a non-identifying suffix", () => {
    const { errors } = resolveCartLines([
      { productId: "prd_unknown_abcdef", variantId: null, quantity: 1 },
    ]);
    expect(errors[0]).toContain("Produto indisponível");
    // Must not echo the full internal id back into user-facing text.
    expect(errors[0]).not.toContain("prd_unknown_abcdef");
  });
});

describe("demo mode detection", () => {
  const write = (over: {
    sku: string;
    isDemo: boolean;
    status: "draft" | "published";
  }): Parameters<typeof createProduct>[0] => ({
    name: `Artigo ${over.sku}`,
    sku: over.sku,
    slug: "",
    description: "",
    categoryId: null,
    basePrice: 100000,
    status: over.status,
    sortOrder: 0,
    isDemo: over.isDemo,
    images: [],
    variants: [],
  });

  it("is driven by published demo articles, not by a constant", () => {
    // The seeded fixture already has one published demo article.
    expect(hasPublishedDemoProducts()).toBe(true);

    // A draft is invisible on the storefront, so it changes nothing.
    createProduct(write({ sku: "ZG-T-DEMO-DRAFT", isDemo: true, status: "draft" }));
    expect(hasPublishedDemoProducts()).toBe(true);

    // A real article is never counted as demo...
    const real = createProduct(
      write({ sku: "ZG-T-REAL", isDemo: false, status: "published" }),
    );
    expect(real.isDemo).toBe(false);

    // ...and archiving every published demo switches the banner off.
    for (const row of many<{ id: string }>(
      "SELECT id FROM products WHERE is_demo = 1 AND status = 'published'",
    )) {
      setProductStatus(row.id, "archived");
    }
    expect(hasPublishedDemoProducts()).toBe(false);
  });
});

describe("request schema strictness", () => {
  it("accepts the shape the UI actually sends", () => {
    const parsed = cartRequestSchema.safeParse({
      lines: [{ productId: "prd_a", variantId: "var_a", quantity: 1 }],
      customerName: "Ana",
      city: "Maputo",
      notes: "Entregar à tarde",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects unknown keys instead of dropping them", () => {
    // A nested customer object is the mistake this guards against: silently
    // ignoring it produced a message with no customer details at all.
    const parsed = cartRequestSchema.safeParse({
      lines: [{ productId: "prd_a", variantId: null, quantity: 1 }],
      customer: { name: "Ana" },
    });
    expect(parsed.success).toBe(false);
  });

  it("never accepts a client-supplied price", () => {
    const parsed = cartRequestSchema.safeParse({
      lines: [{ productId: "prd_a", variantId: null, quantity: 1, unitPrice: 1 }],
    });
    expect(parsed.success).toBe(false);
  });
});
