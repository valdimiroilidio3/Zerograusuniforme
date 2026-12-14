import Link from "next/link";
import { Wordmark } from "@/components/ui/marks";
import { MAP_URL, WHATSAPP, WHATSAPP_SECONDARY } from "@/lib/quotation";

export default function StoreShell({ children }: { children: React.ReactNode }) {
  return <>
    <header className="light-nav relative z-10 border-b border-[#c7ddec] bg-[#f7fbff] text-[#102b4c]">
      <div className="shell flex min-h-[76px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 sm:min-h-[88px]">
        <Link href="/" aria-label="ZERO GRAUS — início" className="group flex min-h-11 items-center gap-3">
          <span className="hidden h-9 w-9 place-items-center rounded-full bg-[#0b3d76] text-xs font-bold tracking-tight text-white sm:grid">0°</span>
          <span><Wordmark className="text-xl sm:text-2xl" /><span className="mt-1 block text-[8px] font-semibold uppercase tracking-[.28em] text-[#53718e]">Uniformes</span></span>
        </Link>
        <nav aria-label="Navegação principal" className="flex items-center gap-3 text-xs font-medium sm:gap-7 sm:text-sm">
          <Link href="/catalogo" className="inline-flex min-h-11 items-center text-[#234466] transition hover:text-[#006ac1]">Catálogo</Link>
          <Link href="/contacto" className="inline-flex min-h-11 items-center text-[#234466] transition hover:text-[#006ac1]">A loja</Link>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0b3d76] px-4 font-semibold text-white transition hover:bg-[#1262ae] sm:px-5">WhatsApp <span aria-hidden>↗</span></a>
        </nav>
      </div>
    </header>
    <main id="conteudo">{children}</main>
    <footer className="border-t border-white/10 bg-[#071a35]"><div className="shell grid gap-10 py-16 md:grid-cols-3">
      <div><Wordmark className="text-2xl" /><p className="mt-5 max-w-xs text-sm leading-6 text-[#bfcee0]">Uniformes escolares. Escolha a sua peça e fale directamente com a nossa equipa.</p></div>
      <div><p className="label text-[#8bbde7]">Fale connosco</p><a className="mt-4 block text-sm text-white hover:text-[#a9d8ff]" href={`https://wa.me/${WHATSAPP}`}>+258 84 830 4000 ↗</a><a className="mt-3 block text-sm text-white hover:text-[#a9d8ff]" href={`https://wa.me/${WHATSAPP_SECONDARY}`}>+258 86 830 4001 ↗</a></div>
      <div><p className="label text-[#8bbde7]">Encontre-nos</p><p className="mt-4 text-sm text-[#bfcee0]">N4 · Matola, Moçambique</p><a href={MAP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-[#a9d8ff] underline underline-offset-4">Abrir no Google Maps ↗</a></div>
    </div><div className="shell border-t border-white/10 py-5 text-xs text-[#9db3ca]">© {new Date().getFullYear()} ZERO GRAUS UNIFORMES</div></footer>
  </>;
}
