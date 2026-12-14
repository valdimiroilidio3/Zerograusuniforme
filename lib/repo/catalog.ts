import "server-only";
import { one, many, run, nowIso, newId } from "@/lib/db";
import type {
  CatalogQuery,
  CatalogResult,
  Category,
  Product,
  ProductImage,
  ProductSummary,
  SortKey,
  Variant,
} from "@/lib/types";
import { STOREFRONT_PAGE_SIZE } from "@/lib/constants";
import { slugify, uniqueSlug } from "@/lib/slug";
import { sortSizes } from "@/lib/sort-sizes";

/* ----------------------------- row mapping ----------------------------- */

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  base_price: number;
  currency: "MZN";
  primary_image: string | null;
  status: Product["status"];
  sort_order: number;
  is_demo: number;
  data_source: string;
  created_at: string;
  updated_at: string;
}

interface VariantRow {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  color_note: string | null;
  type: string | null;
  price_override: number | null;
  stock_quantity: number | null;
  is_available: number;
  sort_order: number;
}

interface ImageRow {
  id: string;
  image_url: string;
  alt_text: string;
  width: number | null;
  height: number | null;
  blur_data: string | null;
  color: string | null;
  sort_order: number;
}

const PRODUCT_COLUMNS = `
  p.id, p.sku, p.name, p.slug, p.description, p.category_id,
  c.name AS category_name, c.slug AS category_slug,
  p.base_price, p.currency, p.primary_image, p.status, p.sort_order,
  p.is_demo, p.data_source, p.created_at, p.updated_at
`;

function mapVariant(row: VariantRow): Variant {
  return {
    id: row.id,
    sku: row.sku,
    size: row.size,
    color: row.color,
    colorHex: row.color_hex,
    colorNote: row.color_note,
    type: row.type,
    priceOverride: row.price_override,
    stockQuantity: row.stock_quantity,
    isAvailable: row.is_available === 1,
    sortOrder: row.sort_order,
  };
}

function mapImage(row: ImageRow): ProductImage {
  return {
    id: row.id,
    imageUrl: row.image_url,
    altText: row.alt_text,
    width: row.width,
    height: row.height,
    blurData: row.blur_data,
    color: row.color,
    sortOrder: row.sort_order,
  };
}

/* ------------------------------- categories ---------------------------- */

export function listCategories(options: { includeInactive?: boolean } = {}): Category[] {
  const rows = many<{
    id: string;
    name: string;
    slug: string;
    description: string;
    image_url: string | null;
    sort_order: number;
    is_active: number;
    product_count: number;
  }>(
    `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.sort_order, c.is_active,
            (SELECT COUNT(*) FROM products p
              WHERE p.category_id = c.id AND p.status = 'published') AS product_count
       FROM categories c
      ${options.includeInactive ? "" : "WHERE c.is_active = 1"}
      ORDER BY c.sort_order ASC, c.name ASC`,
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    imageUrl: r.image_url,
    sortOrder: r.sort_order,
    isActive: r.is_active === 1,
    productCount: r.product_count,
  }));
}

export function getCategoryBySlug(slug: string): Category | null {
  const row = one<{
    id: string;
    name: string;
    slug: string;
    description: string;
    image_url: string | null;
    sort_order: number;
    is_active: number;
  }>(
    `SELECT id, name, slug, description, image_url, sort_order, is_active
       FROM categories WHERE slug = ?`,
    slug,
  );
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

export function getCategoryById(id: string): Category | null {
  const row = one<{
    id: string;
    name: string;
    slug: string;
    description: string;
    image_url: string | null;
    sort_order: number;
    is_active: number;
  }>(
    `SELECT id, name, slug, description, image_url, sort_order, is_active
       FROM categories WHERE id = ?`,
    id,
  );
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

/* -------------------------------- catalog ------------------------------ */

export function queryCatalog(query: CatalogQuery, pageSize = STOREFRONT_PAGE_SIZE): CatalogResult {
  const where: string[] = ["p.status = 'published'"];
  const params: unknown[] = [];

  if (query.q) {
    const like = `%${query.q.replace(/[%_]/g, (m) => `\\${m}`)}%`;
    where.push(
      "(p.name LIKE ? ESCAPE '\\' OR p.sku LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')",
    );
    params.push(like, like, like);
  }

  if (query.category) {
    where.push("c.slug = ?");
    params.push(query.category);
  }

  if (query.inStockOnly) {
    where.push(`(
      EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id
              AND v.is_available = 1 AND (v.stock_quantity IS NULL OR v.stock_quantity > 0))
      OR (NOT EXISTS (SELECT 1 FROM product_variants v2 WHERE v2.product_id = p.id))
    )`);
  }

  if (query.sizes.length > 0) {
    const placeholders = query.sizes.map(() => "?").join(",");
    where.push(
      `EXISTS (SELECT 1 FROM product_variants vs WHERE vs.product_id = p.id AND vs.size IN (${placeholders}))`,
    );
    params.push(...query.sizes);
  }

  const whereSql = `WHERE ${where.join(" AND ")}`;

  const orderBy: Record<SortKey, string> = {
    newest: "p.sort_order ASC, p.created_at DESC",
    "price-asc": "p.base_price ASC, p.name ASC",
    "price-desc": "p.base_price DESC, p.name ASC",
    "name-asc": "p.name ASC",
  };

  const total =
    one<{ total: number }>(
      `SELECT COUNT(*) AS total FROM products p
         LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`,
      ...params,
    )?.total ?? 0;

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page), pageCount);
  const offset = (page - 1) * pageSize;

  const rows = many<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereSql}
      ORDER BY ${orderBy[query.sort]}
      LIMIT ? OFFSET ?`,
    ...params,
    pageSize,
    offset,
  );

  const items = rows.map((row) => mapSummary(row));
  hydrateVariantSummaries(items);
  hydratePhotos(items);

  const sizeRows = many<{ size: string }>(
    `SELECT DISTINCT v.size AS size
       FROM product_variants v JOIN products p ON p.id = v.product_id
      WHERE p.status = 'published' AND v.size IS NOT NULL AND v.size <> ''
      ORDER BY v.size`,
  );

  return {
    items,
    total,
    page,
    pageSize,
    pageCount,
    // Domain ordering (XS→XXL, 36→46), never lexicographic.
    facets: { sizes: sortSizes(sizeRows.map((r) => r.size)) },
  };
}

function mapSummary(row: ProductRow): ProductSummary {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    basePrice: row.base_price,
    primaryImage: row.primary_image,
    photo: photoFromUrl(row.primary_image),
    status: row.status,
    isDemo: row.is_demo === 1,
    updatedAt: row.updated_at,
    variantSummary: null,
    sizes: [],
    colors: [],
    inStock: true,
  };
}

/**
 * Recognises a responsive photograph by its URL shape
 * (`/media/products/<slug>-840.avif`) and returns the srcset base.
 *
 * Uploads served from `/api/uploads` do not match, so they fall through to a
 * plain single-source <img> — which is correct, because those are already one
 * optimised file with no wider variants to offer.
 */
function photoFromUrl(url: string | null): ProductSummary["photo"] {
  if (!url) return null;
  const match = /^\/media\/products\/([a-z0-9-]+)-(\d+)\.(?:avif|webp)$/.exec(url);
  if (!match) return null;
  const base = `/media/products/${match[1]}`;
  const width = 840;
  return { base, width, height: Math.round(width / (4 / 5)), blurData: null };
}

/** Attaches the LQIP for every summary whose photo we recognised. */
function hydratePhotos(items: ProductSummary[]): void {
  const withPhotos = items.filter((item) => item.photo);
  if (withPhotos.length === 0) return;
  const placeholders = withPhotos.map(() => "?").join(",");
  const rows = many<{ product_id: string; blur_data: string | null }>(
    `SELECT product_id, blur_data FROM product_images
      WHERE blur_data IS NOT NULL AND product_id IN (${placeholders})`,
    ...withPhotos.map((item) => item.id),
  );
  const blurById = new Map(rows.map((row) => [row.product_id, row.blur_data]));
  for (const item of withPhotos) {
    item.photo!.blurData = blurById.get(item.id) ?? null;
  }
}

/** Adds size/colour labels + availability to a batch of summaries (single query). */
function hydrateVariantSummaries(items: ProductSummary[]): void {
  if (items.length === 0) return;
  const ids = items.map((i) => i.id);
  const placeholders = ids.map(() => "?").join(",");
  const rows = many<{
    product_id: string;
    size: string | null;
    color: string | null;
    color_hex: string | null;
    is_available: number;
    stock_quantity: number | null;
  }>(
    `SELECT product_id, size, color, color_hex, is_available, stock_quantity
       FROM product_variants WHERE product_id IN (${placeholders})
      ORDER BY sort_order ASC`,
    ...ids,
  );
  const byProduct = new Map<
    string,
    { sizes: Set<string>; colors: Map<string, string | null>; available: boolean }
  >();
  for (const row of rows) {
    const entry = byProduct.get(row.product_id) ?? {
      sizes: new Set<string>(),
      colors: new Map<string, string | null>(),
      available: false,
    };
    if (row.size) entry.sizes.add(row.size);
    if (row.color && !entry.colors.has(row.color)) entry.colors.set(row.color, row.color_hex);
    if (row.is_available && (row.stock_quantity === null || row.stock_quantity > 0)) {
      entry.available = true;
    }
    byProduct.set(row.product_id, entry);
  }
  for (const item of items) {
    const entry = byProduct.get(item.id);
    if (!entry) {
      item.inStock = true;
      item.variantSummary = null;
      item.sizes = [];
      item.colors = [];
      continue;
    }
    item.sizes = sortSizes([...entry.sizes]);
    item.colors = [...entry.colors.entries()].map(([name, hex]) => ({ name, hex }));
    // Compact label for dense contexts; cards use the structured fields.
    item.variantSummary = item.sizes.length > 0 ? item.sizes.join(" / ") : null;
    item.inStock = entry.available;
  }
}

export function getProductBySlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {},
): Product | null {
  const row = one<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? ${options.includeUnpublished ? "" : "AND p.status = 'published'"}`,
    slug,
  );
  if (!row) return null;
  return hydrateProduct(row);
}

export function getProductById(id: string, options: { includeUnpublished?: boolean } = {}): Product | null {
  const row = one<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? ${options.includeUnpublished ? "" : "AND p.status = 'published'"}`,
    id,
  );
  if (!row) return null;
  return hydrateProduct(row);
}

function hydrateProduct(row: ProductRow): Product {
  const variants = many<VariantRow>(
    "SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC",
    row.id,
  ).map(mapVariant);
  const images = many<ImageRow>(
    "SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC",
    row.id,
  ).map(mapImage);
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    description: row.description,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    basePrice: row.base_price,
    currency: row.currency,
    primaryImage: row.primary_image,
    status: row.status,
    sortOrder: row.sort_order,
    isDemo: row.is_demo === 1,
    dataSource: row.data_source,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images,
    variants,
  };
}

export function getRelatedProducts(product: Product, limit = 4): ProductSummary[] {
  const rows = many<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.status = 'published' AND p.id <> ?
      ORDER BY (CASE WHEN p.category_id = ? THEN 0 ELSE 1 END) ASC, p.sort_order ASC
      LIMIT ?`,
    product.id,
    product.categoryId,
    limit,
  );
  const items = rows.map(mapSummary);
  hydrateVariantSummaries(items);
  hydratePhotos(items);
  return items;
}

/* ------------------------------ admin lists ---------------------------- */

export function listAdminProducts(params: {
  q?: string;
  status?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}): { items: ProductSummary[]; total: number; page: number; pageCount: number } {
  const pageSize = params.pageSize ?? 20;
  const where: string[] = ["1 = 1"];
  const args: unknown[] = [];

  if (params.q) {
    const like = `%${params.q.replace(/[%_]/g, (m) => `\\${m}`)}%`;
    where.push("(p.name LIKE ? ESCAPE '\\' OR p.sku LIKE ? ESCAPE '\\')");
    args.push(like, like);
  }
  if (params.status && params.status !== "all") {
    where.push("p.status = ?");
    args.push(params.status);
  }
  if (params.categoryId && params.categoryId !== "all") {
    where.push("p.category_id = ?");
    args.push(params.categoryId);
  }

  const whereSql = `WHERE ${where.join(" AND ")}`;
  const total =
    one<{ total: number }>(`SELECT COUNT(*) AS total FROM products p ${whereSql}`, ...args)?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, params.page ?? 1), pageCount);

  const rows = many<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS} FROM products p LEFT JOIN categories c ON c.id = p.category_id
     ${whereSql} ORDER BY p.updated_at DESC LIMIT ? OFFSET ?`,
    ...args,
    pageSize,
    (page - 1) * pageSize,
  );
  const items = rows.map(mapSummary);
  hydrateVariantSummaries(items);
  hydratePhotos(items);
  return { items, total, page, pageCount };
}

export function catalogStats(): {
  total: number;
  published: number;
  draft: number;
  archived: number;
  demo: number;
  categories: number;
  withImages: number;
  lastUpdated: string | null;
} {
  const row = one<{
    total: number;
    published: number;
    draft: number;
    archived: number;
    demo: number;
    with_images: number;
    last_updated: string | null;
  }>(`SELECT COUNT(*) AS total,
             SUM(status = 'published') AS published,
             SUM(status = 'draft') AS draft,
             SUM(status = 'archived') AS archived,
             SUM(is_demo = 1) AS demo,
             SUM(primary_image IS NOT NULL) AS with_images,
             MAX(updated_at) AS last_updated
        FROM products`);
  const categories = one<{ c: number }>("SELECT COUNT(*) AS c FROM categories")?.c ?? 0;
  return {
    total: row?.total ?? 0,
    published: row?.published ?? 0,
    draft: row?.draft ?? 0,
    archived: row?.archived ?? 0,
    demo: row?.demo ?? 0,
    categories,
    withImages: row?.with_images ?? 0,
    lastUpdated: row?.last_updated ?? null,
  };
}

/* --------------------------- cart resolution --------------------------- */

export interface ResolvedLine {
  product: Product;
  variant: Variant | null;
  unitPrice: number;
}

/**
 * Server-authoritative price/variant resolution for the cart.
 * The browser only ever sends ids + quantities; prices come from here.
 */
export function resolveCartLines(
  inputs: { productId: string; variantId: string | null; quantity: number }[],
): { resolved: ResolvedLine[]; errors: string[] } {
  const resolved: ResolvedLine[] = [];
  const errors: string[] = [];

  for (const input of inputs) {
    const product = getProductById(input.productId);
    if (!product) {
      errors.push(`Produto indisponível (ref. ${input.productId.slice(-6)}) — removido do pedido.`);
      continue;
    }
    let variant: Variant | null = null;
    if (input.variantId) {
      const found = product.variants.find((v) => v.id === input.variantId);
      if (!found) {
        errors.push(`Variante indisponível em ${product.name} — removida do pedido.`);
        continue;
      }
      variant = found;
    } else if (product.variants.some((v) => v.size || v.color)) {
      errors.push(`Selecione tamanho/cor para ${product.name}.`);
      continue;
    }
    const unitPrice = variant?.priceOverride ?? product.basePrice;
    resolved.push({ product, variant, unitPrice });
  }

  return { resolved, errors };
}

/* ------------------------------- writes -------------------------------- */

export interface CategoryWriteInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export function createCategory(input: CategoryWriteInput): Category {
  const slug = uniqueSlug(slugify(input.slug || input.name), (candidate) =>
    Boolean(one("SELECT 1 FROM categories WHERE slug = ?", candidate)),
  );
  const id = newId("cat");
  run(
    `INSERT INTO categories (id, name, slug, description, image_url, sort_order, is_active, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.name,
    slug,
    input.description,
    input.imageUrl || null,
    input.sortOrder,
    input.isActive ? 1 : 0,
    nowIso(),
  );
  return getCategoryBySlug(slug)!;
}

export function updateCategory(id: string, input: CategoryWriteInput): Category {
  const existing = one<{ id: string }>("SELECT id FROM categories WHERE id = ?", id);
  if (!existing) throw new Error("Categoria não encontrada");
  const slug = uniqueSlug(slugify(input.slug || input.name), (candidate) =>
    Boolean(one("SELECT 1 FROM categories WHERE slug = ? AND id <> ?", candidate, id)),
  );
  run(
    `UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, sort_order = ?,
            is_active = ?, updated_at = ? WHERE id = ?`,
    input.name,
    slug,
    input.description,
    input.imageUrl || null,
    input.sortOrder,
    input.isActive ? 1 : 0,
    nowIso(),
    id,
  );
  return getCategoryBySlug(slug)!;
}

export function deleteCategory(id: string): void {
  run("DELETE FROM categories WHERE id = ?", id);
}
