import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * Guards the photography pipeline.
 *
 * The failure mode this prevents is silent: a master is added or renamed, the
 * derivation step is not re-run, and the catalogue keeps pointing at a file
 * that no longer exists. Nothing throws — the browser just shows a broken
 * image in the most prominent place on the site.
 */
const ROOT = process.cwd();
const MANIFEST = path.join(ROOT, "public", "media", "manifest.json");

interface Manifest {
  products: Record<
    string,
    {
      base: string;
      width: number;
      height: number;
      blurData: string;
      slug?: string;
      colour?: string | null;
    }
  >;
  hero: { base: string; poster: string }[];
}

function loadManifest(): Manifest {
  return JSON.parse(fs.readFileSync(MANIFEST, "utf8")) as Manifest;
}

describe("media pipeline", () => {
  it("ships a manifest", () => {
    expect(fs.existsSync(MANIFEST)).toBe(true);
  });

  it("emits every file the manifest promises", () => {
    const { products } = loadManifest();
    const missing: string[] = [];
    for (const entry of Object.values(products)) {
      for (const width of [420, 840]) {
        for (const ext of ["avif", "webp"]) {
          const file = path.join(ROOT, "public", `${entry.base}-${width}.${ext}`);
          if (!fs.existsSync(file)) missing.push(file.replace(ROOT, ""));
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("keeps each product image small enough to be worth a phone download", () => {
    const { products } = loadManifest();
    for (const entry of Object.values(products)) {
      const file = path.join(ROOT, "public", `${entry.base}-840.avif`);
      const kb = fs.statSync(file).size / 1024;
      // 840px AVIF at q52 lands well under this; a regression that swapped in
      // an unoptimised PNG would blow straight past it.
      expect(kb, `${entry.base} is ${kb.toFixed(0)} KB`).toBeLessThan(90);
    }
  });

  it("inlines a blur placeholder rather than a second request", () => {
    const { products } = loadManifest();
    for (const entry of Object.values(products)) {
      expect(entry.blurData.startsWith("data:image/webp;base64,")).toBe(true);
      // A useful LQIP is tiny; anything larger belongs in a file, not the HTML.
      expect(entry.blurData.length).toBeLessThan(1200);
    }
  });

  it("reports intrinsic dimensions that match the 4:5 card ratio", () => {
    const { products } = loadManifest();
    for (const entry of Object.values(products)) {
      expect(entry.width / entry.height).toBeCloseTo(4 / 5, 1);
    }
  });

  it("provides a hero for every width the page preloads", () => {
    const { hero } = loadManifest();
    expect(hero.length).toBeGreaterThan(0);
    for (const entry of hero) {
      for (const width of [960, 1600, 2400]) {
        expect(fs.existsSync(path.join(ROOT, "public", `${entry.base}-${width}.avif`))).toBe(
          true,
        );
      }
      expect(fs.existsSync(path.join(ROOT, "public", entry.poster))).toBe(true);
    }
  });

  it("names every product photo for a real product and colour", async () => {
    const { products } = loadManifest();
    const { PRODUCTS, SCHOOL_COLOURS } = await import("../scripts/lib/catalogue.mjs");
    const bySlug = new Map(PRODUCTS.map((p: { slug: string }) => [p.slug, p]));
    const failures: string[] = [];

    for (const [key, entry] of Object.entries(products)) {
      // "<product>--<colour>": a photograph must state which colour it shows,
      // because one colour's photo may never stand in for another's.
      const [slug, colourCode] = key.split("--");
      const product = bySlug.get(slug) as
        | { palette: Array<{ code: string }> }
        | undefined;

      if (!colourCode) {
        failures.push(`${key}: sem cor no nome (usar "<artigo>--<cor>")`);
        continue;
      }
      if (!product) {
        failures.push(`${key}: "${slug}" não é um artigo do catálogo`);
        continue;
      }
      if (!SCHOOL_COLOURS[colourCode]) {
        failures.push(`${key}: "${colourCode}" não é uma cor do livro`);
        continue;
      }
      if (!product.palette.some((p) => p.code === colourCode)) {
        failures.push(`${key}: "${slug}" não existe nessa cor`);
      }
      if (entry.slug !== slug || entry.colour !== colourCode) {
        failures.push(`${key}: manifest discorda do nome do ficheiro`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("keeps masters small enough to commit", () => {
    const dir = path.join(ROOT, "assets", "photography");
    let total = 0;
    for (const file of fs.readdirSync(dir)) {
      total += fs.statSync(path.join(dir, file)).size;
    }
    // Masters are ~1 MB total. If someone drops 18 MB of PNGs back in, git
    // history becomes the problem, so this fails loudly instead.
    expect(total / 1024 / 1024).toBeLessThan(4);
  });
});
