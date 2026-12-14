import type { Metadata } from "next";
import { getSettings } from "@/lib/repo/settings";
import { STORE } from "@/lib/constants";
import { Crosshair, WhatsAppIcon } from "@/components/ui/marks";
import { ButtonLink } from "@/components/ui/button";
import { ContactForm } from "@/components/store/contact-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Fale com a ZERO GRAUS UNIFORMES: pedidos por WhatsApp, encomendas para escolas e informação sobre produção em Maputo.",
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  const settings = getSettings();
  const whatsapp = settings.whatsappEffective;

  return (
    <div className="shell pb-24 pt-12">
      <p className="label">Contacto</p>
      <h1 className="display mt-4 max-w-[16ch] text-[clamp(2.6rem,8vw,6rem)]">
        Falar com a loja
      </h1>
      <p className="mt-6 max-w-[52ch] text-sm leading-relaxed text-mist">
        Para pedidos individuais, o caminho mais rápido é montar o carrinho e enviar a mensagem
        preparada. Para escolas, listas de turma ou prazos específicos, use o formulário.
      </p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-8">
          <div className="rounded-sm border border-bone/12 bg-carbon p-6">
            <div className="flex items-center justify-between">
              <h2 className="label">WhatsApp</h2>
              <Crosshair className="text-ice/50" />
            </div>
            {whatsapp ? (
              <>
                <p className="technical mt-3 text-lg text-bone">+{whatsapp}</p>
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex h-11 items-center justify-center gap-2 rounded-sm bg-[#25D366] text-sm font-semibold text-[#062012] transition-colors hover:bg-[#20bd5a]"
                >
                  <WhatsAppIcon />
                  Abrir conversa
                </a>
                <p className="mt-3 text-[0.6875rem] leading-relaxed text-smoke">
                  Horário de resposta e disponibilidade confirmados na conversa.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm leading-relaxed text-warn">
                  O número oficial ainda não está configurado neste ambiente.
                </p>
                <p className="mt-2 text-[0.6875rem] leading-relaxed text-smoke">
                  A loja deve definir STORE_WHATSAPP_NUMBER ou configurar o número no painel de
                  administração antes de receber pedidos.
                </p>
              </>
            )}
          </div>

          <div className="rounded-sm border border-bone/12 bg-carbon p-6">
            <h2 className="label">Loja</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              {STORE.city}, {STORE.country}
            </p>
            <p className="mt-1 text-sm text-smoke">Morada exacta confirmada no atendimento.</p>
            {settings.storeEmail && (
              <a
                href={`mailto:${settings.storeEmail}`}
                className="technical mt-4 block text-xs text-ice underline-offset-4 hover:underline"
              >
                {settings.storeEmail}
              </a>
            )}
          </div>

          <div className="rounded-sm border border-bone/12 bg-carbon p-6">
            <h2 className="label">Encomendas para escolas</h2>
            <p className="mt-3 text-sm leading-relaxed text-smoke">
              Indique a lista de turma com tamanhos e cores, e o prazo desejado. A produção local
              permite ajustar séries pequenas, mas prazos dependem da capacidade do momento.
            </p>
            <ButtonLink href="/catalogo" variant="secondary" size="sm" className="mt-4">
              Ver referências
            </ButtonLink>
          </div>
        </div>

        <ContactForm whatsapp={whatsapp} storeEmail={settings.storeEmail} />
      </div>
    </div>
  );
}
