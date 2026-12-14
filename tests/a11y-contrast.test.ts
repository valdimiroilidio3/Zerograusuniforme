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
  signal: "#c3f53c",
  "signal-ink": "#0a0c05",
  paper: "#f6f4ef",
  "graphite-ink": "#12120f",
  "paper-muted": "#5c5a54",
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

  /*
   * The paper grid.
   *
   * The catalogue sits on paper now, which inverts the whole palette: bone text
   * would be invisible and ink is correct. These pairs are the ones the new
   * light section actually uses, so they are asserted rather than assumed.
   */
  it("graphite ink is legible on paper", () => {
    expect(contrast(TOKENS["graphite-ink"], TOKENS.paper)).toBeGreaterThanOrEqual(7);
  });

  it("muted meta text still clears AA on paper", () => {
    // Category descriptions, size ranges, the demo line.
    expect(contrast(TOKENS["paper-muted"], TOKENS.paper)).toBeGreaterThanOrEqual(4.5);
  });

  it("signal green is legible as a fill and as a mark on dark", () => {
    // Ink on signal — the button and tag contract.
    expect(contrast(TOKENS["signal-ink"], TOKENS.signal)).toBeGreaterThanOrEqual(7);
    // It also clears AA as small type on the dark stage (countdown readout,
    // step numbers). So the colour is free to be used either way, and this test
    // does not impose a rule the palette does not need.
    expect(contrast(TOKENS.signal, TOKENS.ink)).toBeGreaterThanOrEqual(4.5);
  });

  it("demo banner text meets AA against its own surface", () => {
    // warn on the near-black banner
    expect(contrast(TOKENS.warn, "#141310")).toBeGreaterThanOrEqual(4.5);
  });
});

/**
 * Focus indicator contrast (WCAG 2.2 SC 1.4.11, non-text contrast >= 3:1).
 *
 * The global ring is ice, which is strong on the near-black surfaces but only
 * 1.28:1 against bone — so bone-filled buttons had a de facto invisible focus
 * state. The ring is now two-tone and light surfaces flip it to ink. These
 * assertions fail if either half of that contract is removed.
 */
describe("focus indicator", () => {
  const LIGHT_SURFACES = { bone: "#efece5", white: "#ffffff", "bone-soft": "#f7f4ee" } as const;

  it("ice ring clears 3:1 on every dark surface", () => {
    for (const surface of BACKGROUNDS) {
      expect(contrast(TOKENS.ice, TOKENS[surface])).toBeGreaterThanOrEqual(3);
    }
  });

  it("ink ring clears 3:1 on every light surface", () => {
    for (const hex of Object.values(LIGHT_SURFACES)) {
      expect(contrast(TOKENS.ink, hex)).toBeGreaterThanOrEqual(3);
    }
  });

  it("records that ice alone would be invisible on bone", () => {
    // Guards the reason the two-tone ring exists. If this ever passes 3:1 the
    // special case can be deleted.
    expect(contrast(TOKENS.ice, LIGHT_SURFACES.bone)).toBeLessThan(3);
  });
});
