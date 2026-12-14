#!/usr/bin/env node
/**
 * Derives every image the storefront ships from the "masters" in
 * `assets/photography/`.
 *
 * Masters live in assets/photography/ as high-quality WebP (~1 MB each, down
 * from 18 MB of PNG) and are committed as the source of truth, so the site can
 * be rebuilt without a design tool. Nothing ships the masters: this script
 * produces
 *
 *   public/media/hero/*.avif|webp        responsive hero stills + poster
 *   public/media/products/<slug>@<w>.*   responsive product crops
 *   public/media/products/<slug>-blur    tiny LQIP inlined by the seeder
 *
 * and writes a manifest the seeder reads to attach the right file and the
 * right intrinsic dimensions to each product. Re-running is safe.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const MASTERS = path.join(ROOT, "assets", "photography");
const OUT = path.join(ROOT, "public", "media");

const PRODUCT_WIDTHS = [420, 840];
const PRODUCT_RATIO = 4 / 5;
const HERO_WIDTHS = [960, 1600, 2400];
const HERO_RATIO = 16 / 9;

/*
 * Masters are discovered from filenames, not listed by hand.
 *
 *   <product-slug>--<colour-code>.webp   one colourway of one product
 *   <product-slug>.webp                  the product, when colour is irrelevant
 *   hero-*.webp                          hero stills
 *
 * Keying on product + colour is the whole point: a school list says
 * "polo, azul-marinho", and the photo the parent sees must be that colour, not
 * whichever colour happened to be shot first. Listing them by hand is how you
 * end up with the wrong colour behind the wrong swatch.
 */
function discoverMasters(files) {
  const products = new Map(); // key -> { slug, colour|null, file }
  const hero = [];
  for (const file of files) {
    if (!file.endsWith(".webp")) continue;
    const base = file.replace(/\.webp$/, "");
    if (base.startsWith("hero-")) {
      hero.push({ name: base, file });
      continue;
    }
    const split = base.split("--");
    const slug = split[0];
    const colourCode = split[1] ?? null;
    products.set(base, { slug, colourCode, base });
  }
  return { products, hero };
}


async function emit(buffer, base, widths, ratio, quality) {
  const written = [];
  for (const width of widths) {
    const height = Math.round(width / ratio);
    for (const format of ["avif", "webp"]) {
      const file = `${base}-${width}.${format}`;
      await sharp(buffer)
        .resize(width, height, { fit: "cover", position: "attention" })
        .toFormat(format, {
          quality: format === "avif" ? quality.avif : quality.webp,
          effort: format === "avif" ? 4 : 6,
        })
        .toFile(file);
      written.push(file);
    }
  }
  return written;
}

async function main() {
  await fs.mkdir(path.join(OUT, "products"), { recursive: true });
  await fs.mkdir(path.join(OUT, "hero"), { recursive: true });

  const manifest = { products: {}, hero: [] };
  let bytes = 0;

  const masterFiles = (await fs.readdir(MASTERS)).filter((f) => f.endsWith(".webp"));
  const { products: productMasters, hero: heroMasters } = discoverMasters(masterFiles);

  for (const { base: key } of productMasters.values()) {
    let buffer;
    try {
      buffer = await fs.readFile(path.join(MASTERS, `${key}.webp`));
    } catch {
      console.warn(`  ! master em falta: ${key}.webp — ignorado`);
      continue;
    }

    const files = await emit(
      buffer,
      path.join(OUT, "products", key),
      PRODUCT_WIDTHS,
      PRODUCT_RATIO,
      { avif: 52, webp: 78 },
    );

    const blur = await sharp(buffer)
      .resize(12, 15, { fit: "cover", position: "attention" })
      .webp({ quality: 32 })
      .toBuffer();

    const largest = PRODUCT_WIDTHS[PRODUCT_WIDTHS.length - 1];
    manifest.products[key] = {
      base: `/media/products/${key}`,
      width: largest,
      height: Math.round(largest / PRODUCT_RATIO),
      blurData: `data:image/webp;base64,${blur.toString("base64")}`,
      // Recorded so the seed can resolve a photo by product + colour without
      // parsing the filename. "polo-escolar--branco" means what it says.
      slug: key.split("--")[0],
      colour: key.split("--")[1] ?? null,
    };

    for (const file of files) bytes += (await fs.stat(file)).size;
    process.stdout.write(`  · ${key}\n`);
  }

  if (heroMasters.length === 0) console.warn("  ! nenhum master de herói encontrado");
  for (const { name } of heroMasters) {
    let buffer;
    try {
      buffer = await fs.readFile(path.join(MASTERS, `${name}.webp`));
    } catch {
      console.warn(`  ! master em falta: ${name}.webp — ignorado`);
      continue;
    }

    const files = await emit(
      buffer,
      path.join(OUT, "hero", name),
      HERO_WIDTHS,
      HERO_RATIO,
      { avif: 46, webp: 74 },
    );

    const poster = path.join(OUT, "hero", `${name}-poster.webp`);
    await sharp(buffer)
      .resize(1600, 900, { fit: "cover" })
      .webp({ quality: 76 })
      .toFile(poster);
    files.push(poster);

    manifest.hero.push({
      base: `/media/hero/${name}`,
      poster: `/media/hero/${name}-poster.webp`,
    });

    for (const file of files) bytes += (await fs.stat(file)).size;
    process.stdout.write(`  · hero ${name}\n`);
  }

  await fs.writeFile(
    path.join(OUT, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  console.log(`\n  derivadas: ${(bytes / 1024 / 1024).toFixed(2)} MB em public/media/`);
}

await main();
