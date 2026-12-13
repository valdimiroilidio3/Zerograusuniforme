import { z } from "zod";
import { PRODUCT_STATUSES, CART_LIMITS } from "./constants";

/* ------------------------------- Cart ---------------------------------- */

/**
 * A cart line carries identity and quantity — nothing else.
 *
 * Strict so that a client sending `unitPrice`, `total` or `name` is rejected
 * rather than quietly ignored. The server resolves every price from the
 * database, so such a field could never have an effect; rejecting it makes that
 * unambiguous instead of leaving a caller believing their price was accepted.
 */
export const cartLineSchema = z
  .object({
    productId: z.string().min(3).max(64),
    variantId: z.string().min(3).max(64).nullable(),
    quantity: z.number().int().min(1).max(CART_LIMITS.maxQuantityPerLine),
  })
  .strict();

/**
 * Strict by design.
 *
 * These endpoints take only ids and quantities plus a little optional customer
 * detail. Without `.strict()` an unknown key (a nested `customer` object, a
 * mistyped `total`, a stale client sending `price`) is dropped silently — the
 * request still succeeds, which hides the mistake and makes it look as though
 * the data was used. Here it fails loudly instead. Note that prices are never
 * read from the body at all: they are always recomputed from the database.
 */
export const cartRequestSchema = z
  .object({
    lines: z.array(cartLineSchema).max(CART_LIMITS.maxLines),
    city: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(600).optional(),
    customerName: z.string().trim().max(80).optional(),
  })
  .strict();

export type CartRequestBody = z.infer<typeof cartRequestSchema>;

export const orderIntentRequestSchema = cartRequestSchema.extend({
  lines: z.array(cartLineSchema).min(1).max(CART_LIMITS.maxLines),
});

/* ------------------------------ Catalog -------------------------------- */

export const sortKeys = ["newest", "price-asc", "price-desc", "name-asc"] as const;

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(80).catch(""),
  category: z.string().trim().max(80).nullable().catch(null),
  sort: z.enum(sortKeys).catch("newest"),
  page: z.coerce.number().int().min(1).max(999).catch(1),
  sizes: z.array(z.string().max(12)).max(10).catch([]),
  inStockOnly: z.boolean().catch(false),
});

/* ------------------------------- Admin --------------------------------- */

const priceCents = z
  .number({ message: "Preço inválido" })
  .int("O preço deve ser um número inteiro de cêntimos")
  .min(0, "O preço não pode ser negativo")
  .max(500_000_000, "Preço fora do intervalo suportado");

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email inválido").max(120),
  password: z.string().min(1, "Introduza a palavra-passe").max(200),
});

export const variantInputSchema = z.object({
  id: z.string().max(64).optional(),
  sku: z.string().trim().min(1, "SKU obrigatório").max(40),
  size: z.string().trim().max(12).nullable(),
  color: z.string().trim().max(40).nullable(),
  colorHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Cor hexadecimal inválida")
    .nullable(),
  priceOverride: priceCents.nullable(),
  stockQuantity: z.number().int().min(0).max(1_000_000).nullable(),
  isAvailable: z.boolean(),
});

export const imageInputSchema = z.object({
  id: z.string().max(64).optional(),
  imageUrl: z
    .string()
    .max(400)
    .refine(
      (url) => /^\/uploads\/[a-z0-9._-]+$/i.test(url) || /^\/placeholders\/[a-z0-9._-]+$/i.test(url),
      "Caminho de imagem não permitido",
    ),
  altText: z.string().trim().min(1, "Texto alternativo obrigatório").max(180),
  width: z.number().int().positive().max(12000).nullable(),
  height: z.number().int().positive().max(12000).nullable(),
  blurData: z.string().max(4000).nullable(),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Nome obrigatório").max(120),
  sku: z
    .string()
    .trim()
    .min(2, "SKU obrigatório")
    .max(40)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/, "SKU só pode conter letras, números, . _ / -"),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido")
    .or(z.literal("")),
  description: z.string().trim().max(4000).default(""),
  categoryId: z.string().max(64).nullable(),
  basePrice: priceCents,
  status: z.enum(PRODUCT_STATUSES),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isDemo: z.boolean().default(false),
  images: z.array(imageInputSchema).max(10, "Máximo de 10 imagens").default([]),
  variants: z.array(variantInputSchema).max(60, "Máximo de 60 variantes").default([]),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Nome obrigatório").max(60),
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido")
    .or(z.literal("")),
  description: z.string().trim().max(400).default(""),
  imageUrl: z
    .string()
    .max(400)
    .refine(
      (url) => url === "" || /^\/uploads\/[a-z0-9._-]+$/i.test(url) || /^\/placeholders\/[a-z0-9._-]+$/i.test(url),
      "Caminho de imagem não permitido",
    )
    .default(""),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const settingsInputSchema = z.object({
  storeWhatsapp: z
    .string()
    .trim()
    .regex(/^\d{9,15}$/, "Número deve ter 9 a 15 dígitos (indicativo + número)"),
  storeEmail: z.string().trim().email("Email inválido").max(120).or(z.literal("")),
  orderIntro: z.string().trim().max(280).default(""),
  shippingFlatCents: priceCents,
  freeShippingThresholdCents: priceCents,
});

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
