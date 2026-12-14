"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CART_KEY, validLine, type EnquiryLine } from "@/lib/enquiry-cart";

type Context = { lines: EnquiryLine[]; ready: boolean; add: (line: EnquiryLine) => void; remove: (index: number) => void; quantity: (index: number, value: number) => void };
const CartContext = createContext<Context | null>(null);
export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<EnquiryLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const stored = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]"); if (Array.isArray(stored)) setLines(stored.filter(validLine).slice(0, 50)); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(CART_KEY, JSON.stringify(lines)); } catch {} } }, [lines, ready]);
  const value = useMemo<Context>(() => ({ lines, ready,
    add: line => { if (!validLine(line)) return; setLines(current => { const index = current.findIndex(item => item.id === line.id && item.tier === line.tier && item.detail === line.detail); if (index < 0) return current.length < 50 ? [...current, line] : current; return current.map((item, i) => i === index ? { ...item, quantity: Math.min(99, item.quantity + line.quantity) } : item); }); },
    remove: index => setLines(current => current.filter((_, i) => i !== index)),
    quantity: (index, value) => { if (!Number.isInteger(value)) return; setLines(current => current.map((item, i) => i === index ? { ...item, quantity: Math.max(1, Math.min(99, value)) } : item)); },
  }), [lines, ready]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useEnquiry() { const value = useContext(CartContext); if (!value) throw new Error("EnquiryProvider missing"); return value; }
