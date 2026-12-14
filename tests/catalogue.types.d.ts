/**
 * Types for the catalogue scripts, which are plain ESM so the seed can run under
 * `node` without a build step.
 *
 * Only the surface the tests touch is declared. Keeping this next to the tests —
 * rather than adding `allowJs` to the whole project — means the app's strict
 * TypeScript stays strict.
 */

declare module "*/scripts/lib/catalogue.mjs" {
  export interface CatalogueColour {
    code: string;
    name: string;
    hex: string;
  }

  export interface CataloguePaletteEntry {
    code: string;
    surface: string;
    sizes: string[];
  }

  export interface CatalogueProduct {
    slug: string;
    name: string;
    sku: string;
    category: string;
    type: string;
    description: string;
    basePrice: number;
    ladder: "age" | "height" | "auto";
    palette: CataloguePaletteEntry[];
    featured?: boolean;
  }

  export const SCHOOL_COLOURS: Record<string, { name: string; hex: string }>;
  export const CATEGORIES: Array<{
    slug: string;
    name: string;
    description: string;
    sortOrder: number;
  }>;
  export const PRODUCTS: CatalogueProduct[];
  export function colour(code: string): CatalogueColour;
}

declare module "*/scripts/lib/colours.mjs" {
  export interface ColourProfile {
    description: string;
    type?: string;
    note: string;
  }

  export const COLOUR_PROFILES: Record<string, ColourProfile>;
  export const COLOUR_TYPE_OVERRIDES: Record<string, string>;
  export const COLOUR_TYPE_BY_PRODUCT: Record<string, Record<string, string>>;
  export function colourProfile(code: string): ColourProfile;
  export function typeFor(code: string, productType: string, productSlug?: string): string;
}

declare module "*/scripts/lib/art.mjs" {
  export const PLATE_TYPES: readonly string[];
  export function flatSvg(options: Record<string, unknown>): string;
  export function garmentPlate(options: Record<string, unknown>): Promise<Buffer>;
}
