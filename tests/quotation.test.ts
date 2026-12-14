import { describe, expect, it } from "vitest";
import { QUOTATION, WHATSAPP, WHATSAPP_SECONDARY, whatsappLink } from "../lib/quotation";

describe("2026 quotation", () => {
  it("keeps unique categories and a price cell for each quoted group", () => {
    expect(new Set(QUOTATION.map((group) => group.id)).size).toBe(QUOTATION.length);
    for (const group of QUOTATION) for (const row of group.rows) {
      expect(row.prices).toHaveLength(3);
      expect(row.prices.every(Boolean)).toBe(true);
    }
  });
  it("preserves known values and marks unclear prices for confirmation", () => {
    const skirt = QUOTATION[0].rows.find((row) => row.name === "Saia");
    expect(skirt?.prices).toEqual(["675", "775", "875"]);
    expect(QUOTATION[0].rows.find((row) => row.name === "Saia xadrez ZG")?.prices[1]).toBe("Consultar");
    expect(QUOTATION.flatMap((group) => group.rows).find((row) => row.name === "Polo")?.prices).toEqual(["400", "450", "500 / 550"]);
  });
  it("uses the store's supplied numbers and includes the chosen product in the message", () => {
    expect(WHATSAPP).toBe("258848304000");
    expect(WHATSAPP_SECONDARY).toBe("258868304001");
    const url = new URL(whatsappLink("Camisa curta"));
    expect(url.pathname).toBe(`/${WHATSAPP}`);
    expect(url.searchParams.get("text")).toContain("Camisa curta");
  });
});
