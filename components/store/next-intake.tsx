"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/marks";

/**
 * Countdown to the next intake.
 *
 * The reference layout has a black band with a large day/hour/minute/second
 * readout. A countdown is only honest if it points at something real, so the
 * date is an explicit, configurable target — the next school-term intake — and
 * the copy says what it is counting to. When the date has passed the band
 * degrades to a plain "listas abertas" message rather than showing zeros.
 *
 * Rendered as a client component because a countdown that only updates on
 * reload is worse than no countdown. The first paint on the server shows the
 * target date, so there is no empty box before hydration and no layout shift.
 */
export function NextIntake({
  target,
  label = "Próxima entrada",
}: {
  /** ISO date (timezone-less, treated as Maputo local). */
  target: string;
  label?: string;
}) {
  const deadline = useMemo(() => new Date(`${target}T00:00:00+02:00`).getTime(), [target]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = now === null ? null : Math.max(0, deadline - now);
  const open = now !== null && remaining === 0;

  const parts = (() => {
    if (remaining === null) return null;
    const totalSeconds = Math.floor(remaining / 1000);
    return {
      days: Math.floor(totalSeconds / 86_400),
      hours: Math.floor((totalSeconds % 86_400) / 3_600),
      minutes: Math.floor((totalSeconds % 3_600) / 60),
      seconds: totalSeconds % 60,
    };
  })();

  const shown = ["days", "hours", "minutes", "seconds"] as const;
  const names = { days: "dias", hours: "horas", minutes: "min", seconds: "seg" } as const;

  return (
    <section
      aria-labelledby="entrada-title"
      className="border-t border-bone/10 bg-ink text-bone"
    >
      <div className="shell flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <p className="technical text-[0.625rem] uppercase tracking-[0.22em] text-smoke">
            {label}
          </p>
          <h2
            id="entrada-title"
            className="display mt-1.5 text-[clamp(1.8rem,4.4vw,3rem)] text-bone"
          >
            Listas de turma
          </h2>
          <p className="mt-1 text-[0.8125rem] text-mist">
            {open
              ? "Encomendas abertas — fale com a loja."
              : "Até ao fecho das encomendas para a próxima entrada."}
          </p>
        </div>

        {parts ? (
          <div className="flex items-end gap-4 sm:gap-7">
            {shown.map((key) => (
              <div key={key} className="text-center">
                <span className="technical block text-[clamp(1.9rem,5.2vw,3.4rem)] leading-none text-signal tabular">
                  {String(parts[key]).padStart(2, "0")}
                </span>
                <span className="technical mt-2 block text-[0.5625rem] uppercase tracking-[0.18em] text-smoke">
                  {names[key]}
                </span>
              </div>
            ))}
          </div>
        ) : (
          // Server render: the readout is a real element from the first paint,
          // sized to the same metrics, so hydration does not move anything.
          <p className="technical text-[clamp(1.9rem,5.2vw,3.4rem)] leading-none text-signal">
            {new Date(deadline).toLocaleDateString("pt-PT", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}

        <Link
          href="/contacto"
          className="technical group inline-flex shrink-0 items-center gap-2 self-start border border-bone/25 px-4 py-3 text-[0.625rem] uppercase tracking-[0.16em] text-bone transition-colors hover:border-signal hover:text-signal lg:self-auto"
        >
          Encomendar
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
