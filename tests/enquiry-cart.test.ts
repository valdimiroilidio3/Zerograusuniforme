import { describe, expect, it } from "vitest";
import { cartWhatsAppLink, enquiryMessage, lineAmount, validLine } from "../lib/enquiry-cart";
import { PRODUCTS, quotedAmount } from "../lib/quotation";

describe("catalogue enquiry list", () => {
  const product = PRODUCTS.find(p => p.name === "Saia")!;
  it("parses only unambiguous quotation amounts", () => {
    expect(quotedAmount("1.200")).toBe(1200);
    expect(quotedAmount("575 / 600")).toBeNull();
    expect(quotedAmount("Consultar")).toBeNull();
  });
  it("calculates safe estimates, quantities and encoded WhatsApp message", () => {
    const line = {id: product.id, tier: 0, quantity: 2, detail: "8, azul & branco"};
    expect(validLine(line)).toBe(true);
    expect(lineAmount(line)).toBe(1350);
    const text = new URL(cartWhatsAppLink([line])).searchParams.get("text")!;
    expect(text).toContain("Saia");
    expect(text).toContain("azul & branco");
    expect(text).toContain("1.350 MZN");
    expect(text).toContain("estimado");
  });
  it("never calculates a total for an ambiguous price", () => {
    const shirt = PRODUCTS.find(p => p.name === "Camisa curta")!;
    const line = {id:shirt.id,tier:2,quantity:1,detail:""};
    expect(lineAmount(line)).toBeNull();
    expect(enquiryMessage([line])).toContain("Total a confirmar");
  });
  it("rejects invalid stored lines", () => {
    expect(validLine({id:"unknown", tier:0, quantity:1, detail:""})).toBe(false);
    expect(validLine({id:product.id, tier:0, quantity:-2, detail:""})).toBe(false);
  });
});
