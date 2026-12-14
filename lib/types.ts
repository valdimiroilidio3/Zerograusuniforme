import type { ProductStatus } from "./constants";

export type { ProductStatus };

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
  blurData: string | null;
  /** Colour code this image depicts; null when the image is not colour-specific. */
  color: string | null;
  sortOrder: number;
}

export interface Variant {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  /** What this colour is, in the store's words. Null when unset. */
  colorNote: string | null;
  /** Garment type for this colourway; may differ from the product's type. */
  type: string | null;
  priceOverride: number | null;
  stockQuantity: number | null;
  isAvailable: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  basePrice: number; // integer cents
  currency: "MZN";
  primaryImage: string | null;
  status: ProductStatus;
  sortOrder: number;
  isDemo: boolean;
  dataSource: string;
  createdAt: string;
  updatedAt: string;
  images: ProductImage[];
  variants: Variant[];
}

export interface ProductSummary {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categoryName: string | null;
  categorySlug: string | null;
  basePrice: number;
  primaryImage: string | null;
  /**
   * When the primary image is a pre-built responsive photograph under
   * /media/products, this carries its srcset base plus intrinsic size so the
   * card can reserve the right box. Null for uploads served from /api/uploads,
   * which are rendered as a single <img>.
   */
  photo: { base: string; width: number; height: number; blurData: string | null } | null;
  status: ProductStatus;
  isDemo: boolean;
  updatedAt: string;
  variantSummary: string | null;
  /** Distinct sizes, domain-ordered (XS→XXL, 36→46). */
  sizes: string[];
  /** Distinct colours with hex, for compact swatches on cards. */
  colors: { name: string; hex: string | null }[];
  inStock: boolean;
}

export type SortKey = "newest" | "price-asc" | "price-desc" | "name-asc";

export interface CatalogQuery {
  q: string;
  category: string | null;
  sort: SortKey;
  page: number;
  sizes: string[];
  inStockOnly: boolean;
}

export interface CatalogResult {
  items: ProductSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  facets: { sizes: string[] };
}

/** Cart line as stored client-side; prices are re-resolved server-side. */
export interface CartLineInput {
  productId: string;
  variantId: string | null;
  quantity: number;
}

export interface CartLine {
  key: string;
  productId: string;
  variantId: string | null;
  sku: string;
  name: string;
  slug: string;
  image: string | null;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number; // integer cents, server-resolved
  lineTotal: number; // integer cents
  inStock: boolean;
  isDemo: boolean;
  issue?: string;
}

export interface CartPricing {
  subtotal: number;
  shipping: number;
  shippingWaived: boolean;
  total: number;
  freeShippingThreshold: number;
}

export interface CartSummary {
  lines: CartLine[];
  pricing: CartPricing;
  itemCount: number;
  issues: { key: string; message: string }[];
}

export interface AdminSession {
  adminId: string;
  displayName: string;
  role: "owner" | "editor";
  csrfToken: string;
  expiresAt: string;
}

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
