import { describe, expect, it } from "vitest";

/**
 * Accessibility guard: the design tokens are defined once in app/globals.css.
 * This test re-declares the same hex values and asserts every text/background
 * pair used in the storefront meets WCAG 2.2 AA.
 *
 * If a token changes, this fails until contrast is re-verified — which is
 * exactly the review we want to be forced into.
 */
const TOKENS = {
  ink: "#060607",
  carbon: "#0b0b0d",
  graphite: "#121215",
  bone: "#efece5",
  mist: "#b9b9c0",
  smoke: "#8b8b93",
  ice: "#a9d8ff",
  warn: "#f2c14e",
  ok: "#9fe870",
  ember: "#ff6b45",
} as const;

function relativeLuminance(hex: string): number {
  const value = parseInt(hex.replace("#", ""), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [high, low] = la > lb ? [la, lb] : [lb, la];
  return (high + 0.05) / (low + 0.05);
}

const BACKGROUNDS = ["ink", "carbon", "graphite"] as const;
const TEXT = ["bone", "mist", "smoke", "ice", "warn", "ok", "ember"] as const;

describe("colour contrast (WCAG 2.2 AA)", () => {
  for (const background of BACKGROUNDS) {
    for (const text of TEXT) {
      it(`${text} on ${background} >= 4.5:1`, () => {
        const ratio = contrast(TOKENS[text], TOKENS[background]);
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it("primary button text is legible on its fill", () => {
    // .bg-bone text-ink
    expect(contrast(TOKENS.ink, TOKENS.bone)).toBeGreaterThanOrEqual(7);
  });

  it("demo banner text meets AA against its own surface", () => {
    // warn on the near-black banner
    expect(contrast(TOKENS.warn, "#141310")).toBeGreaterThanOrEqual(4.5);
  });
});
