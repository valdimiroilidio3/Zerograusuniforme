"use client";
import Link from "next/link";
import { useEnquiry } from "./enquiry-provider";
export function CartCount() { const { lines, ready } = useEnquiry(); const count = lines.reduce((sum, line) => sum + line.quantity, 0); return <Link href="/carrinho" className="inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-widest hover:text-[#2369a0]">Lista <span className="grid h-6 min-w-6 place-items-center rounded-full border border-current px-1 text-[10px]" aria-label={`${ready ? count : 0} artigos`}>{ready ? count : 0}</span></Link>; }
