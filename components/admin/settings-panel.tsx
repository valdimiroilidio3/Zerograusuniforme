"use client";

import { useState } from "react";
import { centsToMeticais, formatMZNDetailed, parsePriceToCents } from "@/lib/money";
import type { SettingsShape } from "./dashboard";

/**
 * Commercial settings.
 *
 * The WhatsApp number here is the operational fallback used when no
 * STORE_WHATSAPP_NUMBER environment variable is present. The panel shows which
 * source is actually in effect so nobody debugs the wrong layer.
 */
export function SettingsPanel({
  initial,
  csrf,
  onSaved,
}: {
  initial: SettingsShape;
  csrf: () => Promise<string | null>;
  onSaved: (message: string, tone: "ok" | "error") => void;
}) {
  const [whatsapp, setWhatsapp] = useState(initial.storeWhatsapp);
  const [email, setEmail] = useState(initial.storeEmail);
  const [intro, setIntro] = useState(initial.orderIntro);
  const [shipping, setShipping] = useState(String(centsToMeticais(initial.shippingFlatCents)));
  const [threshold, setThreshold] = useState(
    String(centsToMeticais(initial.freeShippingThresholdCents)),
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const effective = initial.whatsappEffective;
  /*
   * The server resolves the number as `STORE_WHATSAPP_NUMBER || stored panel
   * value`. If the two disagree, an environment variable is winning — this is
   * detected from server-supplied values rather than a NEXT_PUBLIC_ build flag,
   * which would be absent whenever only the server-side variable is set.
   */
  const envOverride = Boolean(effective && initial.storeWhatsapp !== effective);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const shippingCents = parsePriceToCents(shipping);
    const thresholdCents = parsePriceToCents(threshold);
    if (shippingCents === null || thresholdCents === null) {
      setErrors({ shipping: "Indique valores válidos em meticais." });
      setSaving(false);
      return;
    }

    const token = await csrf();
    if (!token) {
      onSaved("Sessão inválida.", "error");
      setSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-zg-csrf": token },
        body: JSON.stringify({
          storeWhatsapp: whatsapp.replace(/\D/g, ""),
          storeEmail: email,
          orderIntro: intro,
          shippingFlatCents: shippingCents,
          freeShippingThresholdCents: thresholdCents,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; fieldErrors?: Record<string, string> }
        | null;
      if (!response.ok) {
        if (payload?.fieldErrors) setErrors(payload.fieldErrors);
        onSaved(payload?.error ?? "Não foi possível guardar.", "error");
        return;
      }
      onSaved("Configurações guardadas.", "ok");
    } catch {
      onSaved("Falha de rede ao guardar.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-6 max-w-2xl space-y-6" noValidate>
      <section className="rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
        <h2 className="text-[0.9375rem] text-[#efece5]">WhatsApp e contacto</h2>
        <p className="mt-1 text-[0.75rem] leading-relaxed text-[#8b8b93]">
          O número é usado para gerar os links de pedido. Sem número configurado, o checkout bloqueia
          em vez de produzir um link inválido.
        </p>

        {effective ? (
          <div className="mt-3 rounded-xs border border-[#9fe870]/25 bg-[#9fe870]/[0.05] px-3 py-2">
            <p className="technical text-[0.6875rem] text-[#9fe870]">
              em uso: +{effective}
              {envOverride ? " (definido por variável de ambiente)" : " (a partir do painel)"}
            </p>
            {envOverride && (
              <p className="mt-2 text-[0.75rem] leading-relaxed text-[#f2c14e]">
                O número em uso vem da variável de ambiente e sobrepõe-se a este campo. Altere{" "}
                <code className="technical">STORE_WHATSAPP_NUMBER</code> no servidor para o mudar —
                guardar aqui não terá efeito.
              </p>
            )}
          </div>
        ) : (
          <p className="technical mt-3 rounded-xs border border-[#f2c14e]/25 bg-[#f2c14e]/[0.05] px-3 py-2 text-[0.6875rem] text-[#f2c14e]">
            nenhum número válido configurado
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-whatsapp" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Número (indicativo + número)
            </label>
            <input
              id="s-whatsapp"
              value={whatsapp}
              onChange={(event) => setWhatsapp(event.target.value.replace(/[^\d]/g, ""))}
              placeholder="258840000000"
              inputMode="numeric"
              className="technical h-10 w-full px-3 text-[0.8125rem]"
            />
            {errors.storeWhatsapp && (
              <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">{errors.storeWhatsapp}</p>
            )}
          </div>

          <div>
            <label htmlFor="s-email" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Email de contacto
            </label>
            <input
              id="s-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-10 w-full px-3 text-[0.8125rem]"
            />
            {errors.storeEmail && (
              <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">{errors.storeEmail}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="s-intro" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
            Primeira linha da mensagem de pedido
          </label>
          <textarea
            id="s-intro"
            value={intro}
            onChange={(event) => setIntro(event.target.value)}
            rows={2}
            maxLength={280}
            className="w-full px-3 py-2 text-[0.8125rem]"
          />
        </div>
      </section>

      <section className="rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
        <h2 className="text-[0.9375rem] text-[#efece5]">Entrega (estimativa)</h2>
        <p className="mt-1 text-[0.75rem] leading-relaxed text-[#8b8b93]">
          Estes valores apenas alimentam a estimativa no carrinho. A loja confirma sempre a entrega
          real na conversa.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-shipping" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Custo fixo (MZN)
            </label>
            <input
              id="s-shipping"
              value={shipping}
              onChange={(event) => setShipping(event.target.value)}
              inputMode="decimal"
              className="technical h-10 w-full px-3 text-[0.8125rem]"
            />
            <p className="technical mt-1 text-[0.6875rem] text-[#63636b]">
              {parsePriceToCents(shipping) !== null
                ? `→ ${formatMZNDetailed(parsePriceToCents(shipping)!)}`
                : "valor inválido"}
            </p>
            {errors.shipping && (
              <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">{errors.shipping}</p>
            )}
          </div>

          <div>
            <label htmlFor="s-threshold" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Grátis a partir de (MZN)
            </label>
            <input
              id="s-threshold"
              value={threshold}
              onChange={(event) => setThreshold(event.target.value)}
              inputMode="decimal"
              className="technical h-10 w-full px-3 text-[0.8125rem]"
            />
            <p className="technical mt-1 text-[0.6875rem] text-[#63636b]">
              {parsePriceToCents(threshold) !== null
                ? `→ ${formatMZNDetailed(parsePriceToCents(threshold)!)}`
                : "valor inválido"}
            </p>
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="rounded-sm bg-[#efece5] px-5 py-2.5 text-[0.8125rem] font-medium text-[#060607] hover:bg-white disabled:opacity-50"
      >
        {saving ? "A guardar…" : "Guardar configurações"}
      </button>
    </form>
  );
}
