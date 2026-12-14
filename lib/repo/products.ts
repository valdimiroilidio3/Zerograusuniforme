import "server-only";
import { one, run, transaction, nowIso, newId } from "@/lib/db";
import { slugify, uniqueSlug } from "@/lib/slug";
import type { Category, Product } from "@/lib/types";
import { getProductById, getProductBySlug } from "./catalog";

export interface VariantWriteInput {
  id?: string;
  sku: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  /** What this colour is, in the store's words. */
  colorNote?: string | null;
  /** Garment type for this colourway, when it differs from the product. */
  type?: string | null;
  priceOverride: number | null;
  stockQuantity: number | null;
  isAvailable: boolean;
}

export interface ImageWriteInput {
  id?: string;
  imageUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
  blurData: string | null;
  /** Colour code this image depicts; omit for non-colour-specific images. */
  color?: string | null;
}

export interface ProductWriteInput {
  name: string;
  sku: string;
  slug: string;
  description: string;
  categoryId: string | null;
  basePrice: number;
  status: Product["status"];
  sortOrder: number;
  isDemo: boolean;
  images: ImageWriteInput[];
  variants: VariantWriteInput[];
}

export class RepoError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

function assertUniqueSku(sku: string, excludeProductId?: string): void {
  const clash = excludeProductId
    ? one<Product>("SELECT id, name, status, is_demo AS isDemo, base_price AS basePrice, slug, sku, description, category_id AS categoryId, primary_image AS primaryImage, sort_order AS sortOrder, created_at AS createdAt, updated_at AS updatedAt, currency, data_source AS dataSource FROM products WHERE sku = ? AND id <> ?", sku, excludeProductId)
    : one<Product>("SELECT * FROM products WHERE sku = ?", sku);
  if (clash) {
    throw new RepoError(
      `Já existe um artigo com a referência ${sku}${clash.name ? ` (${clash.name})` : ""}.`,
      "sku",
    );
  }
}

function assertCategory(categoryId: string | null): void {
  if (!categoryId) return;
  const exists = one<Category extends never ? never : { id: string }>(
    "SELECT id FROM categories WHERE id = ?",
    categoryId,
  );
  if (!exists) throw new RepoError("Categoria inválida.", "categoryId");
}

export function createProduct(input: ProductWriteInput): Product {
  assertUniqueSku(input.sku);
  assertCategory(input.categoryId);

  const slug = uniqueSlug(slugify(input.slug || input.name), (candidate) =>
    Boolean(one("SELECT 1 FROM products WHERE slug = ?", candidate)),
  );

  const id = newId("prd");
  const now = nowIso();

  transaction(() => {
    run(
      `INSERT INTO products
        (id, sku, name, slug, description, category_id, base_price, currency, primary_image,
         status, sort_order, is_demo, data_source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'MZN', ?, ?, ?, ?, 'admin', ?, ?)`,
      id,
      input.sku,
      input.name,
      slug,
      input.description,
      input.categoryId,
      input.basePrice,
      input.images[0]?.imageUrl ?? null,
      input.status,
      input.sortOrder,
      input.isDemo ? 1 : 0,
      now,
      now,
    );

    replaceImages(id, input.images);
    insertVariants(id, input.variants);
  });

  return getProductById(id, { includeUnpublished: true })!;
}

export function updateProduct(id: string, input: ProductWriteInput): Product {
  const existing = one<{ id: string }>("SELECT id FROM products WHERE id = ?", id);
  if (!existing) throw new Error("Artigo não encontrado.");
  assertUniqueSku(input.sku, id);
  assertCategory(input.categoryId);

  const slug = uniqueSlug(slugify(input.slug || input.name), (candidate) =>
    Boolean(one("SELECT 1 FROM products WHERE slug = ? AND id <> ?", candidate, id)),
  );

  transaction(() => {
    run(
      `UPDATE products SET sku = ?, name = ?, slug = ?, description = ?, category_id = ?,
              base_price = ?, primary_image = ?, status = ?, sort_order = ?, is_demo = ?, updated_at = ?
        WHERE id = ?`,
      input.sku,
      input.name,
      slug,
      input.description,
      input.categoryId,
      input.basePrice,
      input.images[0]?.imageUrl ?? null,
      input.status,
      input.sortOrder,
      input.isDemo ? 1 : 0,
      nowIso(),
      id,
    );

    replaceImages(id, input.images);

    // Variants: upsert provided rows (keeping their ids so carts/links don't
    // silently re-point), then delete removed ones.
    const keepIds: string[] = [];
    for (const [index, variant] of input.variants.entries()) {
      if (variant.id) {
        const owned = one<{ id: string }>(
          "SELECT id FROM product_variants WHERE id = ? AND product_id = ?",
          variant.id,
          id,
        );
        if (!owned) throw new RepoError("Variante não pertence a este artigo.", "variants");
        run(
          `UPDATE product_variants SET sku = ?, size = ?, color = ?, color_hex = ?,
                  price_override = ?, stock_quantity = ?, is_available = ?, sort_order = ?
            WHERE id = ?`,
          variant.sku,
          variant.size,
          variant.color,
          variant.colorHex,
          variant.colorNote ?? null,
          variant.type ?? null,
          variant.priceOverride,
          variant.stockQuantity,
          variant.isAvailable ? 1 : 0,
          index,
          variant.id,
        );
        keepIds.push(variant.id);
      } else {
        const newVariantId = newId("var");
        run(
          `INSERT INTO product_variants
            (id, product_id, sku, size, color, color_hex, color_note, type, price_override, stock_quantity, is_available, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          newVariantId,
          id,
          variant.sku,
          variant.size,
          variant.color,
          variant.colorHex,
          variant.colorNote ?? null,
          variant.type ?? null,
          variant.priceOverride,
          variant.stockQuantity,
          variant.isAvailable ? 1 : 0,
          index,
        );
        keepIds.push(newVariantId);
      }
    }
    if (keepIds.length === 0) {
      run("DELETE FROM product_variants WHERE product_id = ?", id);
    } else {
      run(
        `DELETE FROM product_variants WHERE product_id = ? AND id NOT IN (${keepIds.map(() => "?").join(",")})`,
        id,
        ...keepIds,
      );
    }
  });

  return getProductById(id, { includeUnpublished: true })!;
}

function insertVariants(productId: string, variants: VariantWriteInput[]): void {
  for (const [index, variant] of variants.entries()) {
    run(
      `INSERT INTO product_variants
        (id, product_id, sku, size, color, color_hex, color_note, type, price_override, stock_quantity, is_available, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      newId("var"),
      productId,
      variant.sku,
      variant.size,
      variant.color,
      variant.colorHex,
      variant.colorNote ?? null,
      variant.type ?? null,
      variant.priceOverride,
      variant.stockQuantity,
      variant.isAvailable ? 1 : 0,
      index,
    );
  }
}

function replaceImages(productId: string, images: ImageWriteInput[]): void {
  run("DELETE FROM product_images WHERE product_id = ?", productId);
  for (const [index, image] of images.entries()) {
    run(
      `INSERT INTO product_images (id, product_id, image_url, alt_text, width, height, blur_data, color, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      newId("img"),
      productId,
      image.imageUrl,
      image.altText,
      image.width,
      image.height,
      image.blurData,
      image.color ?? null,
      index,
    );
  }
}

export function setProductStatus(id: string, status: Product["status"]): void {
  run("UPDATE products SET status = ?, updated_at = ? WHERE id = ?", status, nowIso(), id);
}

export function duplicateProduct(id: string): Product {
  const source = getProductById(id, { includeUnpublished: true });
  if (!source) throw new Error("Artigo não encontrado.");

  let counter = 2;
  let sku = `${source.sku}-C${counter}`;
  while (one("SELECT 1 FROM products WHERE sku = ?", sku)) {
    counter += 1;
    sku = `${source.sku}-C${counter}`;
  }

  return createProduct({
    name: `${source.name} (cópia)`,
    sku,
    slug: "",
    description: source.description,
    categoryId: source.categoryId,
    basePrice: source.basePrice,
    status: "draft",
    sortOrder: source.sortOrder,
    isDemo: source.isDemo,
    images: source.images.map((image) => ({
      imageUrl: image.imageUrl,
      altText: image.altText,
      width: image.width,
      height: image.height,
      blurData: image.blurData,
    })),
    variants: source.variants.map((variant) => ({
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      priceOverride: variant.priceOverride,
      stockQuantity: variant.stockQuantity,
      isAvailable: variant.isAvailable,
    })),
  });
}

export function deleteProduct(id: string): void {
  const used = one<{ c: number }>(
    "SELECT COUNT(*) AS c FROM order_intents WHERE snapshot LIKE ?",
    `%${id}%`,
  );
  if (used && used.c > 0) {
    // Historical order intents must stay readable: archive instead of delete.
    setProductStatus(id, "archived");
    throw new RepoError(
      "Este artigo aparece em pedidos registados. Foi arquivado em vez de eliminado para preservar o histórico.",
    );
  }
  run("DELETE FROM products WHERE id = ?", id);
}

/**
 * True while any published article is still flagged as demo.
 *
 * The storefront uses this to decide whether to show the demo banner: once the
 * store goes live the banner disappears on its own, rather than depending on
 * someone remembering to remove it.
 */
export function hasPublishedDemoProducts(): boolean {
  const row = one<{ count: number }>(
    "SELECT COUNT(*) AS count FROM products WHERE is_demo = 1 AND status = 'published'",
  );
  return (row?.count ?? 0) > 0;
}

export function productExistsBySlug(slug: string, excludeId?: string): boolean {
  const row = excludeId
    ? one("SELECT 1 FROM products WHERE slug = ? AND id <> ?", slug, excludeId)
    : one("SELECT 1 FROM products WHERE slug = ?", slug);
  return Boolean(row);
}

export function findProductForEdit(id: string): Product | null {
  return getProductById(id, { includeUnpublished: true });
}

export function findProductBySlugForPreview(slug: string): Product | null {
  return getProductBySlug(slug, { includeUnpublished: true });
}
