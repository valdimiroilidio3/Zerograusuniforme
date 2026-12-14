import { AGE_LABELS, findQuotedProduct, formatQuote, quotedAmount, configuredWhatsApp } from "./quotation";
export type EnquiryLine = { id: string; tier: number; detail: string; quantity: number };
export const CART_KEY = "zg.enquiry.v1";
export function validLine(value: unknown): value is EnquiryLine {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && !!findQuotedProduct(v.id) && Number.isInteger(v.tier) && Number(v.tier) >= 0 && Number(v.tier) < 3 && typeof v.detail === "string" && v.detail.length <= 120 && Number.isInteger(v.quantity) && Number(v.quantity) >= 1 && Number(v.quantity) <= 99;
}
export function lineAmount(line: EnquiryLine): number | null {
  const product = findQuotedProduct(line.id);
  const price = product ? quotedAmount(product.prices[line.tier]) : null;
  return price === null ? null : price * line.quantity;
}
export function enquiryMessage(lines: EnquiryLine[]): string {
  const valid = lines.filter(validLine);
  const items = valid.map((line, i) => {
    const product = findQuotedProduct(line.id)!;
    const amount = lineAmount(line);
    return `${i + 1}. ${product.name} — ${AGE_LABELS[line.tier]}, quantidade: ${line.quantity}${line.detail ? `, tamanho/cor: ${line.detail}` : ""}${amount !== null ? `, subtotal estimado: ${formatQuote(amount)}` : ", preço a consultar"}`;
  });
  const amounts = valid.map(lineAmount);
  const total = amounts.length && amounts.every(value => value !== null) ? `\nTotal estimado: ${formatQuote(amounts.reduce<number>((sum, value) => sum + (value ?? 0), 0))}.` : "\nTotal a confirmar com a loja.";
  return `Olá! Gostaria de consultar os seguintes artigos ZERO GRAUS:\n\n${items.join("\n")}${total}\n\nValores da cotação de 2026; por favor confirmem tamanhos, preços e disponibilidade.`;
}
export function cartWhatsAppLink(lines: EnquiryLine[]): string { return `https://wa.me/${configuredWhatsApp()}?text=${encodeURIComponent(enquiryMessage(lines))}`; }
