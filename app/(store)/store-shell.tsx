import Link from "next/link";
import { Wordmark } from "@/components/ui/marks";
import { MAP_URL, WHATSAPP, WHATSAPP_SECONDARY } from "@/lib/quotation";

export default function StoreShell({ children }: { children: React.ReactNode }) {
  return <>
    <header className="border-b border-bone/10 bg-ink">
      <div className="shell flex min-h-20 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
        <Link href="/" aria-label="ZERO GRAUS — início"><Wordmark className="text-xl sm:text-2xl" /></Link>
        <nav aria-label="Navegação principal" className="flex items-center gap-4 text-xs sm:gap-8 sm:text-sm">
          <Link href="/catalogo" className="text-mist hover:text-bone">Catálogo</Link>
          <Link href="/contacto" className="text-mist hover:text-bone">Visitar a loja</Link>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="rounded-sm bg-signal px-3 py-3 font-semibold text-signal-ink sm:px-5">WhatsApp ↗</a>
        </nav>
      </div>
    </header>
    <main id="conteudo">{children}</main>
    <footer className="border-t border-bone/10 bg-carbon"><div className="shell grid gap-10 py-14 md:grid-cols-3">
      <div><Wordmark className="text-2xl" /><p className="mt-4 max-w-xs text-sm leading-6 text-mist">Uniformes escolares. Escolha a sua peça e fale directamente com a nossa equipa.</p></div>
      <div><p className="label">Fale connosco</p><a className="mt-4 block text-sm text-bone" href={`https://wa.me/${WHATSAPP}`}>+258 84 830 4000 ↗</a><a className="mt-3 block text-sm text-bone" href={`https://wa.me/${WHATSAPP_SECONDARY}`}>+258 86 830 4001 ↗</a></div>
      <div><p className="label">Encontre-nos</p><p className="mt-4 text-sm text-mist">N4 · Matola, Moçambique</p><a href={MAP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-ice underline">Abrir no Google Maps ↗</a></div>
    </div><div className="shell border-t border-bone/10 py-5 text-xs text-smoke">© {new Date().getFullYear()} ZERO GRAUS UNIFORMES</div></footer>
  </>;
}
