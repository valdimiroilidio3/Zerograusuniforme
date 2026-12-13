import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/marks";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <Wordmark className="text-lg text-smoke" />
      <p className="display mt-8 text-[clamp(4rem,16vw,10rem)] leading-none text-bone">404</p>
      <h1 className="mt-2 text-xl tracking-[-0.02em] text-bone">Esta página não existe</h1>
      <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-smoke">
        O artigo pode ter sido arquivado ou o endereço está incorrecto. Consulte o catálogo para ver
        as referências disponíveis.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/catalogo">Ver catálogo</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Início
        </ButtonLink>
      </div>
      <Link href="/contacto" className="technical mt-8 text-[0.625rem] uppercase tracking-[0.14em] text-smoke hover:text-bone">
        Falar com a loja
      </Link>
    </div>
  );
}
