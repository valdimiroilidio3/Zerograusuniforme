import { describe, expect, it } from "vitest";
import { compareSizes, labelSize, sortSizes, summariseSizes } from "@/lib/sort-sizes";

describe("children's size ordering", () => {
  it("orders ages numerically, not lexicographically", () => {
    // The bug this guards: "10" sorts before "4" as a string, which puts the
    // largest age first in the filter list.
    expect(sortSizes(["12", "4", "10", "6", "8"])).toEqual(["4", "6", "8", "10", "12"]);
  });

  it("orders heights ascending", () => {
    expect(sortSizes(["116", "104", "152", "128", "140"], "height")).toEqual([
      "104",
      "116",
      "128",
      "140",
      "152",
    ]);
  });

  it("keeps ages before heights on a mixed list", () => {
    expect(sortSizes(["128", "10", "104", "6"], "auto")).toEqual(["6", "10", "104", "128"]);
  });

  it("keeps staff letter sizes last, in canonical order", () => {
    expect(sortSizes(["M", "10", "XS", "128"])).toEqual(["10", "128", "XS", "M"]);
  });

  it("is a total order", () => {
    const sizes = ["14", "104", "6", "XL", "128", "10"];
    const sorted = sortSizes(sizes);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(compareSizes(sorted[i - 1], sorted[i])).toBeLessThanOrEqual(0);
    }
  });
});

describe("size labels", () => {
  it("names the unit, because a bare number is ambiguous", () => {
    expect(labelSize("10", "age")).toBe("10 anos");
    expect(labelSize("128", "height")).toBe("128 cm");
  });

  it("infers the unit when the ladder is not given", () => {
    expect(labelSize("8")).toBe("8 anos");
    expect(labelSize("140")).toBe("140 cm");
  });

  it("leaves non-numeric sizes alone", () => {
    expect(labelSize("Único")).toBe("Único");
    expect(labelSize("M")).toBe("M");
  });
});

describe("range summaries", () => {
  it("collapses an age range to one unit", () => {
    expect(summariseSizes(["4", "6", "8", "10", "12", "14", "16"], "age")).toBe("4–16 anos");
  });

  it("collapses a height range to centimetres", () => {
    expect(summariseSizes(["104", "116", "128"], "height")).toBe("104–128 cm");
  });

  it("handles a single size", () => {
    expect(summariseSizes(["Único"])).toBe("Único");
  });
});
