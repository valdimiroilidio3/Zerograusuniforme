import { describe, expect, it } from "vitest";
import { PRODUCTS, SCHOOL_COLOURS, colour } from "../scripts/lib/catalogue.mjs";
import { COLOUR_PROFILES, colourProfile, typeFor } from "../scripts/lib/colours.mjs";

/**
 * The catalogue is content, so it is tested like content: the failure mode here
 * is not a crash, it is a colour quietly borrowing another colour's copy, or a
 * garment quietly borrowing another garment's silhouette.
 */

describe("each colour is respected", () => {
  it("gives every colour in the book its own description", () => {
    for (const code of Object.keys(SCHOOL_COLOURS)) {
      const profile = colourProfile(code);
      expect(profile.description.length).toBeGreaterThan(60);
      expect(profile.note.length).toBeGreaterThan(10);
    }
  });

  it("never reuses one colour's description for another", () => {
    const descriptions = Object.values(COLOUR_PROFILES).map((p) => p.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    const notes = Object.values(COLOUR_PROFILES).map((p) => p.note);
    expect(new Set(notes).size).toBe(notes.length);
  });

  it("throws rather than guessing when a colour has no profile", () => {
    expect(() => colourProfile("verde-neon")).toThrow(/perfil de cor em falta/);
    expect(() => colour("verde-neon")).toThrow(/cor desconhecida/);
  });

  it("uses only colours that exist in the book", () => {
    // A typo in a palette must fail the build, not publish a colourless product.
    for (const product of PRODUCTS) {
      for (const entry of product.palette) {
        expect(() => colour(entry.code)).not.toThrow();
        expect(() => colourProfile(entry.code)).not.toThrow();
      }
    }
  });

  it("gives every product a distinct set of colours", () => {
    for (const product of PRODUCTS) {
      const codes = product.palette.map((p) => p.code);
      expect(new Set(codes).size, `${product.slug} repete uma cor`).toBe(codes.length);
    }
  });
});

describe("each product type is respected", () => {
  it("keeps the product's own type unless the colour changes the article", () => {
    expect(typeFor("azul-marinho", "polo")).toBe("polo");
    expect(typeFor("branco", "shirt")).toBe("shirt");
    // The checked cloth is a different article, not a tinted plain shirt.
    expect(typeFor("xadrez", "shirt")).toBe("check-shirt");
    // …and the same cloth on a skirt stays a skirt.
    expect(typeFor("xadrez", "skirt", "saia-de-uniforme")).toBe("check-skirt");
  });
});

describe("catalogue shape", () => {
  it("has unique slugs and SKUs", () => {
    const slugs = PRODUCTS.map((p) => p.slug);
    const skus = PRODUCTS.map((p) => p.sku);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(skus).size).toBe(skus.length);
  });

  it("gives every product at least one colour with at least one size", () => {
    for (const product of PRODUCTS) {
      expect(product.palette.length, `${product.slug} sem cores`).toBeGreaterThan(0);
      for (const entry of product.palette) {
        expect(entry.sizes.length, `${product.slug}/${entry.code} sem tamanhos`).toBeGreaterThan(0);
      }
    }
  });

  it("writes a real description for every product", () => {
    for (const product of PRODUCTS) {
      expect(product.description.length, `${product.slug}`).toBeGreaterThan(80);
    }
  });
});

describe("every garment type can actually be drawn", () => {
  it("has a plate template for each type the catalogue uses", async () => {
    const { PLATE_TYPES } = await import("../scripts/lib/art.mjs");
    // The bug this guards: `TEMPLATES[type] ?? TEMPLATES.tee` silently drew a
    // skirt, a vest and a pair of socks as t-shirts. A wrong drawing is worse
    // than a failed seed, because nobody notices it.
    const used = new Set<string>();
    for (const product of PRODUCTS) {
      for (const entry of product.palette) {
        used.add(typeFor(entry.code, product.type, product.slug) as string);
      }
    }
    for (const type of used) {
      expect(PLATE_TYPES, `sem desenho para o tipo "${type}"`).toContain(type);
    }
  });
});
