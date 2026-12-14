/** Values transcribed from the shop's 2026 quotation. Prices are in MZN.
 * Empty cells are deliberately not inferred; confirm sizes and exceptions with the shop. */
export const WHATSAPP = "258848304000";
export const WHATSAPP_SECONDARY = "258868304001";
export const MAP_URL = "https://maps.google.com/maps/place//data=!4m2!3m1!1s0x1ee68f581cede851:0xcddfce9121256f76?entry=s";
export type QuoteRow = { name: string; prices: [string, string, string] };
export type QuoteGroup = { id: string; name: string; image: string | null; rows: QuoteRow[] };
export const QUOTATION: QuoteGroup[] = [
  { id: "saias", name: "Saias", image: "/media/products/saia-de-uniforme--azul-marinho-840.webp", rows: [
    { name: "Saia", prices: ["675", "775", "875"] },
    { name: "Saia comprida", prices: ["475", "500", "525"] },
    { name: "Saia macacão", prices: ["500", "Consultar", "500"] },
    { name: "Saia xadrez ZG", prices: ["1.000", "Consultar", "1.200"] },
    { name: "Saia com aplique ZG", prices: ["750", "Consultar", "975"] },
  ] },
  { id: "calcas", name: "Calças", image: "/media/products/calca-de-uniforme--azul-marinho-840.webp", rows: [
    { name: "Calça", prices: ["775", "875", "975"] },
    { name: "Calça khaki", prices: ["975", "1.100", "1.200"] },
    { name: "Calça tervira", prices: ["450", "Consultar", "575"] },
  ] },
  { id: "calcoes", name: "Calções e bermudas", image: null, rows: [
    { name: "Calções", prices: ["475", "525", "625"] },
    { name: "Calções E.F. bordados", prices: ["550", "650", "700"] },
    { name: "Calças ZG", prices: ["600", "825", "875"] },
    { name: "Bermudas ZG", prices: ["525", "625", "725"] },
  ] },
  { id: "camisas", name: "Camisas", image: "/media/products/camisa-manga-curta--branco-840.webp", rows: [
    { name: "Camisa curta", prices: ["500", "550", "575 / 600"] },
    { name: "Camisa curta bordada", prices: ["575", "600", "650 / 675"] },
    { name: "Camisa comprida", prices: ["525", "575", "625 / 650"] },
    { name: "Camisa comprida bordada", prices: ["625", "650", "675 / 700"] },
  ] },
  { id: "camisolas", name: "Camisolas e casacos", image: null, rows: [
    { name: "Camisola", prices: ["1.000", "1.100", "1.200"] },
    { name: "Camisola bordada", prices: ["1.150", "1.250", "1.350"] },
    { name: "Casaco de frio", prices: ["1.300", "1.375", "1.450"] },
    { name: "Casaco de frio bordado", prices: ["1.400", "1.450", "1.500"] },
  ] },
  { id: "fatos", name: "Fatos de treino", image: null, rows: [
    { name: "Fato de treino", prices: ["1.175", "1.250", "1.325"] },
    { name: "Fato de treino bordado", prices: ["1.300", "1.400", "1.500"] },
    { name: "Fato de treino especial", prices: ["1.350", "1.550", "1.650"] },
  ] },
  { id: "plovers", name: "Plovers", image: null, rows: [
    { name: "Plover", prices: ["850", "900", "950"] },
    { name: "Plover bordado", prices: ["900", "1.000", "1.100"] },
  ] },
  { id: "polos", name: "Polos e T-shirts", image: "/media/products/polo-escolar--branco-840.webp", rows: [
    { name: "Polo", prices: ["400", "450", "500 / 550"] },
    { name: "Polo bordado", prices: ["525", "550", "625 / 650"] },
    { name: "T-shirt E.F. bordada", prices: ["475", "500", "525 / 550"] },
  ] },
  { id: "outros", name: "Outros", image: "/media/products/meias-escolares--branco-840.webp", rows: [
    { name: "Vestidos", prices: ["1.000", "1.100", "1.200 / 1.300 bordado"] },
    { name: "Meias, gravata, gorro, luvas, cachecol", prices: ["Consultar", "220", "220"] },
    { name: "Sapatos", prices: ["1.150", "1.400", "1.550"] },
    { name: "Sapatilhas", prices: ["Consultar", "Consultar", "Consultar"] },
  ] },
];
export function whatsappLink(product?: string): string {
  const text = product ? `Olá! Gostaria de saber mais sobre ${product}. Podem confirmar o preço, tamanhos e disponibilidade?` : "Olá! Gostaria de saber mais sobre os uniformes ZERO GRAUS.";
  return `https://wa.me/${configuredWhatsApp()}?text=${encodeURIComponent(text)}`;
}

/** Public catalogue IDs refer to the actual quotation, never to demo SKUs. */
export type QuotedProduct = QuoteRow & { id: string; category: string; categoryId: string; image: string | null };
export const AGE_LABELS = ["3–8 anos", "9–13 anos", "14–19 anos / adultos"] as const;
export const PRODUCTS: QuotedProduct[] = QUOTATION.flatMap((group) => group.rows.map((row, index) => ({
  ...row,
  id: `${group.id}--${row.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
  category: group.name,
  categoryId: group.id,
  // Only the category's leading garment has a reasonably matching illustration.
  image: index === 0 && ["saias", "calcas", "camisas", "polos"].includes(group.id) ? group.image : null,
})));
export function findQuotedProduct(id: string) { return PRODUCTS.find(product => product.id === id); }
/** A single unambiguous amount only; never parse ranges, missing values or annotations. */
export function quotedAmount(value: string): number | null {
  if (!/^\d{1,3}(?:\.\d{3})*$/.test(value)) return null;
  const amount = Number(value.replace(/\./g, ""));
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
export function formatQuote(value: number) { return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} MZN`; }
export function configuredWhatsApp(): string {
  const configured = process.env.NEXT_PUBLIC_STORE_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return configured && /^\d{9,15}$/.test(configured) ? configured : WHATSAPP;
}
