"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
export function MobileMenu({number}: {number:string}) {
  const ref = useRef<HTMLDetailsElement>(null); const pathname = usePathname();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  useEffect(() => { const escape = (e: KeyboardEvent) => { if (e.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } }; document.addEventListener("keydown", escape); return () => document.removeEventListener("keydown", escape); }, []);
  return <details ref={ref} className="relative md:hidden"><summary className="flex min-h-11 cursor-pointer list-none items-center border border-[#b5c5c8] px-3 text-xs uppercase tracking-widest">Menu</summary><nav aria-label="Menu móvel" className="absolute right-0 top-full w-52 border border-[#d8e0dd] bg-[#faf9f6] p-4 shadow-xl"><Link href="/catalogo" className="block py-3 text-sm">Catálogo</Link><Link href="/catalogo#saias" className="block py-3 text-sm">Categorias</Link><Link href="/sobre" className="block py-3 text-sm">A marca</Link><Link href="/contacto" className="block py-3 text-sm">Contactos</Link><a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="block py-3 text-sm">WhatsApp ↗</a></nav></details>;
}
