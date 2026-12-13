import "server-only";
import { one, run, nowIso } from "@/lib/db";
import { STORE } from "@/lib/constants";

export interface StoreSettings {
  storeWhatsapp: string;
  storeEmail: string;
  orderIntro: string;
  shippingFlatCents: number;
  freeShippingThresholdCents: number;
}

function read(key: string): string | null {
  return one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key)?.value ?? null;
}

function write(key: string, value: string): void {
  run(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    value,
    nowIso(),
  );
}

/**
 * WhatsApp number resolution. Env vars win (they are the deployment contract);
 * DB settings allow the store to change it from the admin panel without a
 * redeploy. Never generates a placeholder number.
 */
export function resolveWhatsAppNumber(dbValue?: string | null): string | null {
  const candidates = [
    process.env.STORE_WHATSAPP_NUMBER,
    process.env.NEXT_PUBLIC_STORE_WHATSAPP_NUMBER,
    dbValue,
  ];
  for (const candidate of candidates) {
    const digits = (candidate ?? "").replace(/\D/g, "");
    if (/^\d{9,15}$/.test(digits)) return digits;
  }
  return null;
}

export function getSettings(): StoreSettings & { whatsappEffective: string | null } {
  const whatsappDb = read("storeWhatsapp") ?? "";
  return {
    storeWhatsapp: whatsappDb,
    storeEmail: read("storeEmail") ?? process.env.NEXT_PUBLIC_STORE_EMAIL ?? "",
    orderIntro:
      read("orderIntro") ??
      "Olá! Gostaria de consultar a disponibilidade dos seguintes artigos ZERO GRAUS:",
    shippingFlatCents: Number(read("shippingFlatCents") ?? STORE.shippingFlatCents),
    freeShippingThresholdCents: Number(
      read("freeShippingThresholdCents") ?? STORE.freeShippingThresholdCents,
    ),
    whatsappEffective: resolveWhatsAppNumber(whatsappDb),
  };
}

export function saveSettings(input: StoreSettings): void {
  write("storeWhatsapp", input.storeWhatsapp);
  write("storeEmail", input.storeEmail);
  write("orderIntro", input.orderIntro);
  write("shippingFlatCents", String(input.shippingFlatCents));
  write("freeShippingThresholdCents", String(input.freeShippingThresholdCents));
}
