/**
 * Commercial configuration.
 *
 * WhatsApp number resolution order:
 *   1. STORE_WHATSAPP_NUMBER  (E.164 digits, e.g. "258841234567")
 *   2. NEXT_PUBLIC_STORE_WHATSAPP_NUMBER
 *   3. Unconfigured → the site NEVER fabricates a number. The storefront
 *      shows an explicit "configure the number" state instead of a dead link.
 *
 * The shipping line below is a DEMO assumption used only to demonstrate that
 * totals are computed from server-validated values; it must be replaced with
 * the store's real policy before go-live (tracked in docs/RELEASE.md).
 */
export const STORE = {
  name: "ZERO GRAUS",
  legalDescriptor: "UNIFORMES ESCOLARES",
  // Portuguese, because the people who read it are parents in Maputo, not a
  // design jury. "Designed to stand apart" said nothing about school uniforms.
  tagline: "O uniforme que cresce com o aluno.",
  city: "Maputo",
  country: "Moçambique",
  emailEnvVar: "NEXT_PUBLIC_STORE_EMAIL",
  freeShippingThresholdCents: 500_000, // 5 000,00 MT — DEMO
  shippingFlatCents: 25_000, // 250,00 MT — DEMO
} as const;

export const CART_LIMITS = {
  maxQuantityPerLine: 20,
  maxLines: 40,
} as const;

export const PRODUCT_STATUSES = ["draft", "published", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const STOREFRONT_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

export const UPLOAD_POLICY = {
  maxBytes: 8 * 1024 * 1024,
  maxPerProduct: 10,
  allowedMime: ["image/jpeg", "image/png", "image/webp", "image/avif"] as const,
  typesLabel: "JPG, PNG, WebP ou AVIF",
} as const;

export const ADMIN_SESSION_COOKIE = "zg_admin_session";
export const ADMIN_CSRF_HEADER = "x-zg-csrf";
export const ADMIN_CSRF_COOKIE = "zg_admin_csrf";
