import { formatPhoneDisplay } from "@/lib/phone";
import Link from "next/link";
import { STORE } from "@/lib/constants";
import { Wordmark } from "@/components/ui/marks";

export function SiteFooter({
  whatsapp,
  storeEmail,
  categories,
}: {
  whatsapp: string | null;
  storeEmail: string;
  categories: { name: string; slug: string }[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 border-t border-bone/10 bg-carbon">
      <div className="shell py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark className="text-2xl" />
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-smoke">
              Uniformes escolares desenhados e produzidos em Moçambique. Pedidos preparados pelo site e
              confirmados em conversa directa com a loja.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {whatsapp ? (
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="technical inline-flex min-h-[32px] items-center text-xs uppercase tracking-[0.12em] text-ice underline-offset-4 hover:underline"
                >
                  WhatsApp · {formatPhoneDisplay(whatsapp)}
                </a>
              ) : (
                <p className="technical text-xs uppercase tracking-[0.12em] text-smoke">
                  WhatsApp ainda não configurado
                </p>
              )}
              {storeEmail && (
                <a
                  href={`mailto:${storeEmail}`}
                  className="technical inline-flex min-h-[32px] items-center text-xs uppercase tracking-[0.12em] text-smoke underline-offset-4 hover:text-bone hover:underline"
                >
                  {storeEmail}
                </a>
              )}
              <p className="technical text-xs uppercase tracking-[0.12em] text-smoke">
                {STORE.city}, {STORE.country}
              </p>
            </div>
          </div>

          <nav aria-label="Catálogo" className="flex flex-col gap-3">
            <h2 className="label mb-1">Catálogo</h2>
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/catalogo?categoria=${category.slug}`}
                className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone"
              >
                {category.name}
              </Link>
            ))}
            <Link href="/catalogo" className="inline-flex min-h-[32px] items-center text-sm text-ice transition-colors hover:text-bone">
              Ver tudo
            </Link>
          </nav>

          <nav aria-label="Marca" className="flex flex-col gap-3">
            <h2 className="label mb-1">Marca</h2>
            <Link href="/sobre" className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone">
              Sobre a ZERO GRAUS
            </Link>
            <Link href="/sobre#processo" className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone">
              Como encomendar
            </Link>
            <Link href="/contacto" className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone">
              Contacto
            </Link>
            <Link href="/carrinho" className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone">
              Carrinho
            </Link>
          </nav>

          <div className="flex flex-col gap-3">
            <h2 className="label mb-1">Encomendas</h2>
            <p className="text-sm leading-relaxed text-smoke">
              Preços em meticais (MZN). O total apresentado é uma estimativa até confirmação da loja.
            </p>
            <p className="text-sm leading-relaxed text-smoke">
              A preparação do pedido não efectua qualquer pagamento.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-bone/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="technical text-[0.625rem] uppercase tracking-[0.12em] text-smoke">
            © {year} {STORE.name} {STORE.legalDescriptor} · Maputo
          </p>
          <p className="technical text-[0.625rem] uppercase tracking-[0.12em] text-smoke">
            {STORE.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
