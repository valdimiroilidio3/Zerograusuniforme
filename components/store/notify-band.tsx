import Link from "next/link";
import { ArrowRight } from "@/components/ui/marks";

/**
 * "Be first to know" band.
 *
 * The reference ends with an email capture. This store has no mailing list —
 * there is no subscription table, no double opt-in, and inventing one that
 * silently discards addresses would be worse than not having it. So the band
 * keeps the layout and points at the channels that actually reach the shop:
 * WhatsApp for orders, the contact form for everything else.
 *
 * If a real list is ever added, this is the one component to swap.
 */
export function NotifyBand({ whatsapp }: { whatsapp: string | null }) {
  return (
    <section
      aria-labelledby="avisos-title"
      className="relative overflow-hidden border-y border-bone/10 bg-carbon"
    >
      {/* Faint enlargement of the wordmark, as texture — not as information. */}
      <span
        aria-hidden
        className="display pointer-events-none absolute -right-6 -top-10 select-none text-[14rem] leading-none text-bone/[0.04]"
      >
        0°
      </span>

      <div className="shell relative grid gap-8 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
        <div>
          <p className="label">Avisos</p>
          <h2
            id="avisos-title"
            className="display mt-3 text-[clamp(2.2rem,5.4vw,4rem)] text-bone"
          >
            Seja o primeiro a saber
          </h2>
          <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-mist">
            Novas cores, reposições de tamanho e datas de entrada são anunciadas pelo WhatsApp da
            loja. Para listas de turma, use o formulário e recebe resposta directa.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {whatsapp ? (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                "Olá! Gostaria de receber avisos de novas cores e reposições.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 bg-signal px-5 py-4 text-ink transition-colors hover:bg-signal/90"
            >
              <span className="technical text-[0.6875rem] uppercase tracking-[0.16em]">
                Receber avisos por WhatsApp
              </span>
              <ArrowRight className="shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          ) : null}

          <Link
            href="/contacto"
            className="group flex items-center justify-between gap-4 border border-bone/20 px-5 py-4 text-bone transition-colors hover:border-bone/45"
          >
            <span className="technical text-[0.6875rem] uppercase tracking-[0.16em]">
              Encomenda de turma ou escola
            </span>
            <ArrowRight className="shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
