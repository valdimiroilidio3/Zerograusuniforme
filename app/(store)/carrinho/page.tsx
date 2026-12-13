import type { Metadata } from "next";
import { CartReview } from "@/components/store/cart-review";
import { getSettings } from "@/lib/repo/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Carrinho",
  description: "Reveja os artigos selecionados e prepare o seu pedido por WhatsApp.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  const settings = getSettings();

  return (
    <div className="shell pb-24 pt-10">
      <header>
        <nav
          aria-label="Trilho de navegação"
          className="technical flex gap-2 text-[0.5625rem] uppercase tracking-[0.16em] text-smoke"
        >
          <span className="text-mist">Carrinho</span>
        </nav>
        <p className="label mt-6">Revisão</p>
        <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.6rem)]">Preparar pedido</h1>
        <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-mist">
          Confirme os artigos, variantes e quantidades. O site valida preços e disponibilidade no
          servidor e prepara a mensagem — o envio e a confirmação acontecem no WhatsApp com a loja.
        </p>
      </header>

      <div className="rule mt-10" />

      <CartReview whatsappConfigured={Boolean(settings.whatsappEffective)} />
    </div>
  );
}
