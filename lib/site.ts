import { STORE } from "./constants";

export function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}

export const SITE = {
  name: `${STORE.name} ${STORE.legalDescriptor}`,
  shortName: STORE.name,
  tagline: STORE.tagline,
  description:
    "Uniformes e peças técnicas produzidas em Moçambique. Catálogo ZERO GRAUS com pedidos por WhatsApp — consulta de disponibilidade e preços em MZN.",
  locale: "pt_MZ",
  lang: "pt-MZ",
  keywords: [
    "uniformes",
    "Moçambique",
    "Maputo",
    "uniformes escolares",
    "uniformes escolares Maputo",
    "ZERO GRAUS",
    "uniforme escolar por idade",
    "uniforme escolar por altura",
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
