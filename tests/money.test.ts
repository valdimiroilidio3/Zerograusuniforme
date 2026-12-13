import { describe, expect, it } from "vitest";
import { formatPhoneDisplay } from "@/lib/phone";
import {
  centsToMeticais,
  formatMZN,
  formatMZNDetailed,
  isIntCents,
  multiply,
  parsePriceToCents,
  sum,
} from "@/lib/money";

describe("money", () => {
  // Formatting is deterministic (see lib/money.ts) and uses U+00A0 so the
  // server-rendered and client-hydrated strings are byte-identical.
  const NB = "\u00a0";

  it("formats whole meticais with a thousands separator", () => {
    expect(formatMZN(245000)).toBe(`2${NB}450${NB}MT`);
    expect(formatMZN(0)).toBe(`0${NB}MT`);
    expect(formatMZN(125000000)).toBe(`1${NB}250${NB}000${NB}MT`);
    expect(formatMZN(99900)).toBe(`999${NB}MT`);
  });

  it("formats detailed values with two decimals", () => {
    expect(formatMZNDetailed(245000)).toBe(`2${NB}450,00${NB}MT`);
    expect(formatMZNDetailed(12345)).toBe(`123,45${NB}MT`);
    expect(formatMZNDetailed(1)).toBe(`0,01${NB}MT`);
    expect(formatMZNDetailed(100)).toBe(`1,00${NB}MT`);
  });

  it("never loses or invents a cent when rounding to whole meticais", () => {
    expect(formatMZN(249999)).toBe(`2${NB}500${NB}MT`.replace(`2${NB}500`, `2${NB}500`));
    expect(formatMZN(245049)).toBe(`2${NB}450${NB}MT`);
    expect(formatMZN(245050)).toBe(`2${NB}451${NB}MT`);
  });

  it("rejects non-integer or negative cents instead of silently rounding", () => {
    expect(() => formatMZN(12.5)).toThrow(RangeError);
    expect(() => formatMZN(-1)).toThrow(RangeError);
    expect(() => formatMZNDetailed(Number.NaN)).toThrow(RangeError);
    expect(isIntCents(100)).toBe(true);
    expect(isIntCents(10.5)).toBe(false);
    expect(isIntCents(-10)).toBe(false);
  });

  it("parses operator-entered prices with local separators", () => {
    expect(parsePriceToCents("2450")).toBe(245000);
    expect(parsePriceToCents("2 450,00")).toBe(245000);
    expect(parsePriceToCents("2.450,50")).toBeNull(); // ambiguous thousands separator → rejected
    expect(parsePriceToCents("1234,5")).toBe(123450);
    expect(parsePriceToCents("1234.56")).toBe(123456);
    expect(parsePriceToCents("0")).toBe(0);
  });

  it("rounds half-cents deterministically rather than truncating", () => {
    expect(parsePriceToCents("10,994")).toBe(1099);
    expect(parsePriceToCents("10,996")).toBe(1100);
  });

  it("rejects malformed or negative operator input", () => {
    expect(parsePriceToCents("")).toBeNull();
    expect(parsePriceToCents("abc")).toBeNull();
    expect(parsePriceToCents("-5")).toBeNull();
    expect(parsePriceToCents("12,345,6")).toBeNull();
    expect(parsePriceToCents("1e5")).toBeNull();
  });

  it("converts back to meticais for form inputs", () => {
    expect(centsToMeticais(245000)).toBe(2450);
    expect(centsToMeticais(12345)).toBe(123.45);
  });

  it("multiplies without floating point drift", () => {
    // 0.1 + 0.2 style problems are impossible because we never leave integers.
    expect(multiply(245000, 3)).toBe(735000);
    expect(multiply(1999, 17)).toBe(33983);
    expect(() => multiply(100, 0)).toThrow(RangeError);
    expect(() => multiply(-100, 2)).toThrow(RangeError);
    expect(() => multiply(100.5, 2)).toThrow(RangeError);
  });

  it("sums integer cents exactly", () => {
    expect(sum([245000, 165000, 9000])).toBe(419000);
    expect(sum([])).toBe(0);
    expect(() => sum([100, 200.5])).toThrow(RangeError);
  });

  it("is exact across a large cart (no float accumulation)", () => {
    const lines = Array.from({ length: 500 }, () => multiply(1999, 7));
    expect(sum(lines)).toBe(500 * 13993);
  });
});

describe("phone display", () => {
  it("groups a Mozambican number for humans", () => {
    expect(formatPhoneDisplay("258840000000")).toBe("+258 84 000 0000");
  });

  it("tolerates separators in stored values", () => {
    expect(formatPhoneDisplay("+258 84 123 4567")).toBe("+258 84 123 4567");
  });

  it("never drops a digit", () => {
    for (const input of ["258840000000", "+258841234567", "258840000001"]) {
      expect(formatPhoneDisplay(input).replace(/\D/g, "")).toBe(input.replace(/\D/g, ""));
    }
  });

  it("handles other country codes without inventing a grouping", () => {
    expect(formatPhoneDisplay("351912345678")).toBe("+351 912 345 678");
  });
});
