"use client";

import { useProductColour } from "./product-colour";

interface ColourOption {
  name: string;
  note: string | null;
  hex: string | null;
}

/**
 * The chosen colour's own description.
 *
 * Colour is not a filter on this store — it is part of the article. A parent
 * comparing navy with beige has to read what differs about the cloth, so this
 * paragraph switches with the swatch instead of sitting in a shared block of
 * text that says the same thing for every colour.
 *
 * When no colour is chosen yet it shows the first option rather than nothing, so
 * the page is never blank and never implies one colour stands for them all.
 */
export function ColourDetail({ options }: { options: ColourOption[] }) {
  const selection = useProductColour();
  const chosen = selection?.colour ?? null;
  const shown = options.find((option) => option.name === chosen) ?? options[0];

  if (!shown?.note) return null;

  return (
    <div className="mt-5 border-l-2 border-bone/15 pl-4">
      <p className="flex items-center gap-2">
        {shown.hex && (
          <span
            aria-hidden
            className="inline-block h-3 w-3 rounded-full ring-1 ring-bone/20"
            style={{ backgroundColor: shown.hex }}
          />
        )}
        <span className="technical text-[0.625rem] uppercase tracking-[0.16em] text-ice/80">
          {shown.name}
        </span>
        {options.length > 1 && !chosen && (
          <span className="technical text-[0.5625rem] uppercase tracking-[0.12em] text-smoke">
            · escolha a cor para ler a descrição dessa cor
          </span>
        )}
      </p>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-smoke">{shown.note}</p>
    </div>
  );
}
