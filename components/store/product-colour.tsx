"use client";

import { createContext, useContext, useMemo, useState } from "react";

/**
 * The colourway a shopper has chosen on a product page.
 *
 * This exists because colour is not local to the variant picker: choosing
 * "azul-marinho" has to change the photograph above it. A school list is read
 * colour by colour, so the image must answer the same question the swatch does —
 * one colour's photograph may never stand in for another's.
 *
 * Shared state lives here rather than in the gallery or the picker so the two
 * can never disagree. It is deliberately *not* a store: this is per-product UI
 * state, and it dies with the page.
 */
interface ColourSelection {
  colour: string | null;
  setColour: (colour: string | null) => void;
}

const ColourContext = createContext<ColourSelection | null>(null);

export function ProductColourProvider({
  initial = null,
  children,
}: {
  initial?: string | null;
  children: React.ReactNode;
}) {
  const [colour, setColour] = useState<string | null>(initial);
  const value = useMemo(() => ({ colour, setColour }), [colour]);
  return <ColourContext.Provider value={value}>{children}</ColourContext.Provider>;
}

/** Returns null outside a product page, so components stay usable standalone. */
export function useProductColour(): ColourSelection | null {
  return useContext(ColourContext);
}
