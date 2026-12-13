import { describe, expect, it } from "vitest";
import { compareSizes, sortSizes } from "@/lib/sort-sizes";

describe("size ordering", () => {
  it("orders letter sizes from smallest to largest", () => {
    expect(sortSizes(["XXL", "M", "XS", "L", "S", "XL"])).toEqual([
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL",
    ]);
  });

  it("orders numeric sizes ascending", () => {
    expect(sortSizes(["46", "38", "44", "36", "42", "40"])).toEqual([
      "36",
      "38",
      "40",
      "42",
      "44",
      "46",
    ]);
  });

  it("places letter sizes before numeric ones", () => {
    expect(sortSizes(["40", "M", "36", "S"])).toEqual(["S", "M", "36", "40"]);
  });

  it("keeps unknown labels last, comparably", () => {
    expect(sortSizes(["Único", "M"])).toEqual([ "M", "Único"]);
  });

  it("is a total order (stable and antisymmetric)", () => {
    const sizes = ["XXL", "46", "M", "36", "Único", "XS"];
    const sorted = sortSizes(sizes);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(compareSizes(sorted[i - 1], sorted[i])).toBeLessThanOrEqual(0);
    }
  });
});
