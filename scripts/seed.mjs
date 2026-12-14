/**
 * Seed the ZERO GRAUS database with the DEMO catalogue.
 *
 * Usage:  npm run db:seed
 *
 * Safe by design:
 *  - idempotent: existing products/categories (by sku/slug) are left untouched
 *    unless --force is passed
 *  - prints the generated admin credentials ONCE; it never invents a fixed
 *    password that ships in source
 *  - generates all demo imagery locally with sharp (no external downloads)
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import sharp from "sharp";
import { CATEGORIES, PRODUCTS, colour } from "./lib/catalogue.mjs";
import { colourProfile, typeFor } from "./lib/colours.mjs";
import { garmentPlate, categoryPlate } from "./lib/art.mjs";

const force = process.argv.includes("--force");
const root = process.cwd();
const storageDir = path.join(root, "storage");
const uploadsDir = path.join(storageDir, "uploads");
const dbPath = process.env.ZG_DB_PATH ?? path.join(storageDir, "zerograus.db");

/*
 * Photography derived by `npm run images` from assets/photography/.
 *
 * When a colourway has a photograph, it becomes the first image for that colour
 * and the technical plate follows — the drawing is genuinely useful (it names
 * every panel and measurement). Each colour slots its own photo and its own
 * plate, so choosing a swatch swaps both.
 */
const mediaManifest = await fs
  .readFile(path.join(root, "public", "media", "manifest.json"), "utf8")
  .then(JSON.parse)
  .catch(() => ({ products: {}, hero: [] }));

await fs.mkdir(uploadsDir, { recursive: true });
await fs.copyFile(path.join(root, "lib", "db", "schema.sql"), "/tmp/zg-schema.sql").catch(() => {});

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec(await fs.readFile(path.join(root, "lib", "db", "schema.sql"), "utf8"));

const id = (prefix) => `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
const now = () => new Date().toISOString();

function upsertCategory(category) {
  const existing = db.prepare("SELECT id FROM categories WHERE slug = ?").get(category.slug);
  if (existing && !force) return { id: existing.id, created: false };
  const catId = existing?.id ?? id("cat");
  if (existing) {
    db.prepare(
      `UPDATE categories SET name=?, description=?, sort_order=?, is_active=1, updated_at=? WHERE id=?`,
    ).run(category.name, category.description, category.sortOrder, now(), catId);
  } else {
    db.prepare(
      `INSERT INTO categories (id,name,slug,description,image_url,sort_order,is_active,updated_at)
       VALUES (?,?,?,?,?,?,1,?)`,
    ).run(catId, category.name, category.slug, category.description, null, category.sortOrder, now());
  }
  return { id: catId, created: !existing };
}

async function writeImage(buffer, name) {
  // Demo plates are prefixed so they can be committed (see .gitignore) while
  // real photography uploaded through /admin stays out of version control.
  const filename = `demo-${name}.webp`;
  await fs.writeFile(path.join(uploadsDir, filename), buffer);
  const meta = await sharp(buffer).metadata();
  const blur = await sharp(buffer).resize({ width: 16 }).blur(1.2).webp({ quality: 30 }).toBuffer();
  return {
    imageUrl: `/api/uploads/${filename}`,
    width: meta.width ?? null,
    height: meta.height ?? null,
    blurData: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

/**
 * Photograph for one colourway, or null when that colour has no master.
 *
 * Looked up as "<product>--<colour>" because a photograph is only usable if it
 * shows the right colour. Falling back to the product's own photo would put a
 * white polo behind a navy swatch, which is the exact failure this store must
 * not have.
 */
function photoFor(slug, colourCode) {
  const key = `${slug}--${colourCode}`;
  const entry = mediaManifest.products?.[key];
  if (!entry) return null;
  return {
    imageUrl: `${entry.base}-840.avif`,
    width: entry.width,
    height: entry.height,
    blurData: entry.blurData,
  };
}

console.log("\nZERO GRAUS® — seed de catálogo de demonstração\n");

/* ------------------------------ categories ------------------------------ */
const categoryIds = new Map();
for (const category of CATEGORIES) {
  const { id: catId } = upsertCategory(category);
  categoryIds.set(category.slug, catId);
  const plate = await categoryPlate({
    label: category.name,
    accent: category.plate.accent,
    surface: category.plate.surface,
  });
  const written = await writeImage(plate, `cat-${category.slug}`);
  db.prepare("UPDATE categories SET image_url = ? WHERE id = ?").run(
    written.imageUrl,
    catId,
  );
  process.stdout.write(`  · categoria ${category.name}\n`);
}

/* -------------------------------- products ------------------------------ */
let created = 0;
let skipped = 0;

for (const [index, product] of PRODUCTS.entries()) {
  const existing = db.prepare("SELECT id FROM products WHERE sku = ?").get(product.sku);
  if (existing && !force) {
    skipped += 1;
    continue;
  }

  const productId = existing?.id ?? id("prd");
  const timestamp = now();

  if (existing) {
    db.prepare("DELETE FROM product_images WHERE product_id = ?").run(productId);
    db.prepare("DELETE FROM product_variants WHERE product_id = ?").run(productId);
  }

  const images = [];
  const variants = [];
  let variantCounter = 1;

  /*
   * One technical plate per colour, always built from the school colour book.
   *
   * The plate is per-colour on purpose: it is the only image that shows this
   * exact garment in this exact colour, and it is what a parent checks when the
   * school list says "azul-marinho". The photograph (added above) shows the
   * product shape; the plate shows the colourway.
   */
  for (const entry of product.palette) {
    const tone = colour(entry.code);
    const profile = colourProfile(entry.code);
    const garmentType = typeFor(entry.code, product.type, product.slug);

    // Photograph of this colourway, when one has been shot.
    const colourPhoto = photoFor(product.slug, entry.code);
    if (colourPhoto) {
      images.push({
        ...colourPhoto,
        altText: `${product.name} — ${tone.name}`,
        // Same convention as the variant rows below: the display name, never
        // the slug. The gallery matches a photograph to the chosen swatch by
        // string equality, so storing `azul-marinho` here while the swatch
        // reads `Azul-marinho` silently disabled the whole colour swap.
        color: tone.name,
      });
    }

    const plate = await garmentPlate({
      slug: `${product.slug}-${entry.code}`,
      type: garmentType,
      surface: entry.surface,
      accent: tone.hex,
      swatch: tone.hex,
      refLabel: `${product.sku} / ${tone.name}`,
    });
    const name = `${product.slug}-${entry.code}`.slice(0, 60);
    const written = await writeImage(plate, name);
    images.push({
      ...written,
      altText: `${product.name} — ${tone.name} (ficha técnica de demonstração)`,
      color: tone.name,
    });

    for (const size of entry.sizes) {
      variants.push({
        sku: `${product.sku}-${String(variantCounter).padStart(3, "0")}`,
        size,
        // The Portuguese display name, so the WhatsApp message and the admin
        // table both read "Azul-marinho" and never "azul-marinho".
        color: tone.name,
        colorHex: tone.hex,
        // Per-colour copy, not per-product: a parent comparing navy with beige
        // must be told what is different about the cloth, not shown one text twice.
        colorNote: profile.description,
        type: garmentType,
        sortOrder: variants.length,
        // Stock is intentionally left NULL: the store has not confirmed it.
        stockQuantity: null,
        isAvailable: 1,
      });
      variantCounter += 1;
    }
  }

  db.prepare(
    `INSERT INTO products
      (id, sku, name, slug, description, category_id, base_price, currency, primary_image,
       status, sort_order, is_demo, data_source, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?, 'MZN', ?, 'published', ?, 1, 'seed', ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name=excluded.name, slug=excluded.slug, description=excluded.description,
       category_id=excluded.category_id, base_price=excluded.base_price,
       primary_image=excluded.primary_image, sort_order=excluded.sort_order,
       updated_at=excluded.updated_at`,
  ).run(
    productId,
    product.sku,
    product.name,
    product.slug,
    product.description,
    categoryIds.get(product.category),
    product.basePrice,
    images[0]?.imageUrl ?? null,
    (index + 1) * 10,
    timestamp,
    timestamp,
  );

  for (const [imageIndex, image] of images.entries()) {
    db.prepare(
      `INSERT INTO product_images (id, product_id, image_url, alt_text, width, height, blur_data, color, sort_order)
       VALUES (?,?,?,?,?,?,?,?,?)`,
    ).run(
      id("img"),
      productId,
      image.imageUrl,
      image.altText,
      image.width,
      image.height,
      image.blurData,
      image.color ?? null,
      imageIndex,
    );
  }

  for (const variant of variants) {
    db.prepare(
      `INSERT INTO product_variants
        (id, product_id, sku, size, color, color_hex, color_note, type, price_override, stock_quantity, is_available, sort_order)
       VALUES (?,?,?,?,?,?,?,?,NULL,?,?,?)`,
    ).run(
      id("var"),
      productId,
      variant.sku,
      variant.size,
      variant.color,
      variant.colorHex,
      variant.colorNote ?? null,
      variant.type ?? null,
      variant.stockQuantity,
      variant.isAvailable,
      variant.sortOrder,
    );
  }

  created += 1;
  process.stdout.write(`  · ${product.sku}  ${product.name}\n`);
}

/* ------------------------------- settings ------------------------------- */
const settings = [
  [
    "orderIntro",
    "Olá! Gostaria de consultar a disponibilidade dos seguintes artigos ZERO GRAUS:",
  ],
  // Shipping values are DEMO. They exist so the cart can demonstrate a
  // server-side total; the store must confirm its real policy before launch.
  ["shippingFlatCents", "25000"],
  ["freeShippingThresholdCents", "500000"],
];
for (const [key, value] of settings) {
  const exists = db.prepare("SELECT 1 FROM settings WHERE key = ?").get(key);
  if (!exists || force) {
    db.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES (?,?,?)
       ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`,
    ).run(key, value, now());
  }
}

/* -------------------------------- admin --------------------------------- */
const adminEmail = process.env.ADMIN_EMAIL ?? "admin@zerograus.co.mz";
const adminPassword = process.env.ADMIN_PASSWORD;
const hasAdmin = db.prepare("SELECT 1 FROM profiles LIMIT 1").get();

let printedPassword = null;
if (!hasAdmin || force) {
  const password = adminPassword ?? crypto.randomBytes(12).toString("base64url");
  if (!adminPassword) printedPassword = password;

  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password.normalize("NFKC"), salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  const stored = `scrypt$16384$8$1$${salt.toString("base64")}$${hash.toString("base64")}`;

  db.prepare("DELETE FROM profiles").run();
  db.prepare(
    `INSERT INTO profiles (id, email, role, display_name, password_hash) VALUES (?,?,?,?,?)`,
  ).run(id("adm"), adminEmail.toLowerCase(), "owner", "Administração ZERO GRAUS", stored);
}

db.close();

console.log(`\n  categorias: ${CATEGORIES.length}`);
console.log(`  artigos criados: ${created} · ignorados (já existiam): ${skipped}`);
console.log(`  base de dados: ${path.relative(root, dbPath)}`);
console.log(`  imagens: storage/uploads/`);

if (printedPassword) {
  console.log("\n┌───────────────────────────────────────────────────────────┐");
  console.log("│ CREDENCIAIS DE ADMINISTRAÇÃO (guardar agora — não voltam) │");
  console.log("└───────────────────────────────────────────────────────────┘");
  console.log(`  email:    ${adminEmail}`);
  console.log(`  password: ${printedPassword}`);
  console.log("\n  Definir ADMIN_EMAIL / ADMIN_PASSWORD no ambiente substitui isto.\n");
} else {
  console.log(
    hasAdmin && !force
      ? "\n  Administrador existente mantido (use --force para regenerar).\n"
      : "\n  Administrador criado a partir das variáveis de ambiente.\n",
  );
}

if (!process.env.STORE_WHATSAPP_NUMBER && !process.env.NEXT_PUBLIC_STORE_WHATSAPP_NUMBER) {
  console.log("  ⚠ STORE_WHATSAPP_NUMBER não está definido.");
  console.log("    O checkout bloqueará com uma mensagem explícita até ser configurado.\n");
}
