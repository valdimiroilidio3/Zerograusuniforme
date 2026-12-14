"use client";
import { useState } from "react";
import Link from "next/link";
import { AGE_LABELS, type QuotedProduct } from "@/lib/quotation";
import { useEnquiry } from "./enquiry-provider";
import { cartWhatsAppLink } from "@/lib/enquiry-cart";
export function ProductActions({ product }: { product: QuotedProduct }) {
  const [tier, setTier] = useState(0); const [detail, setDetail] = useState(""); const [quantity, setQuantity] = useState(1); const [added, setAdded] = useState(false);
  const cart = useEnquiry();
  return <div className="mt-9 space-y-5 text-[#102e42]">
    <div><label htmlFor="tier" className="text-xs font-semibold uppercase tracking-[.12em]">Faixa da cotação</label><select id="tier" value={tier} onChange={e => setTier(Number(e.target.value))} className="mt-2 min-h-12 w-full border border-[#bec9c9] bg-white px-3 text-sm">{AGE_LABELS.map((label,i) => <option value={i} key={label}>{label} — {product.prices[i]}{product.prices[i] !== "Consultar" ? " MZN" : ""}</option>)}</select><p className="mt-2 text-xs leading-5 text-[#566b72]">Tamanhos e valores dependem do artigo. A loja confirma antes de qualquer pedido.</p></div>
    <div><label htmlFor="detail" className="text-xs font-semibold uppercase tracking-[.12em]">Tamanho e cor desejados <span className="font-normal normal-case tracking-normal">(opcional)</span></label><input id="detail" maxLength={120} value={detail} onChange={e => setDetail(e.target.value)} placeholder="Ex.: tamanho 8, azul-marinho" className="mt-2 min-h-12 w-full border border-[#bec9c9] bg-white px-3 text-sm placeholder:text-[#71848c]" /></div>
    <div><p className="text-xs font-semibold uppercase tracking-[.12em]">Quantidade</p><div className="mt-2 flex w-fit items-center border border-[#bec9c9] bg-white"><button type="button" aria-label="Diminuir quantidade" onClick={() => setQuantity(q => Math.max(1,q-1))} className="h-12 w-12 text-lg">−</button><span className="min-w-8 text-center" aria-label={`Quantidade: ${quantity}`}>{quantity}</span><button type="button" aria-label="Aumentar quantidade" onClick={() => setQuantity(q => Math.min(99,q+1))} className="h-12 w-12 text-lg">+</button></div></div>
    <button type="button" disabled={!cart.ready} onClick={() => { cart.add({id:product.id,tier,detail:detail.trim(),quantity}); setAdded(true); }} className="min-h-14 w-full bg-[#102f47] px-5 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-[#1c587c] disabled:opacity-50">Adicionar à lista</button>
    <div role="status" className="min-h-6 text-sm">{added && <>Adicionado. <Link href="/carrinho" className="underline">Ver a minha lista →</Link></>}</div>
    <a href={cartWhatsAppLink([{id: product.id, tier, detail: detail.trim(), quantity}])} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center border-b border-[#829da9] text-sm font-medium">Consultar directamente no WhatsApp ↗</a>
  </div>;
}
