"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { useCart } from "./cart-provider";
import { BagIcon, CloseIcon, SearchIcon, Wordmark } from "@/components/ui/marks";

const NAV = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?view=coleccoes", label: "Colecções" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contacto", label: "Contacto" },
];

export function SiteHeader({ demoMode = false }: { demoMode?: boolean }) {
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        {/* Shown only while the storefront still contains demo articles; a
            fully real catalogue must not announce itself as a demo. */}
        {demoMode && (
          <div className="border-b border-warn/25 bg-[#141310] px-4 py-1.5 text-center">
            <p className="technical text-[0.625rem] uppercase tracking-[0.16em] text-warn/90">
              Catálogo de demonstração — preços e imagens ilustrativos
            </p>
          </div>
        )}

        <header
          className={clsx(
            "transition-[background-color,backdrop-filter,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            scrolled
              ? "border-b border-bone/10 bg-ink/85 backdrop-blur-xl"
              : "border-b border-transparent bg-transparent",
          )}
        >
          <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
            <Link href="/" className="group flex items-baseline gap-2" aria-label="ZERO GRAUS — início">
              <Wordmark className="text-[1.35rem] text-bone transition-opacity group-hover:opacity-80" />
              <span className="technical hidden text-[0.5625rem] uppercase tracking-[0.2em] text-smoke sm:block">
                uniforms
              </span>
            </Link>

            <nav aria-label="Navegação principal" className="hidden items-center gap-8 md:flex">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "technical text-[0.6875rem] uppercase tracking-[0.16em] transition-colors",
                    pathname === item.href.split("?")[0]
                      ? "text-bone"
                      : "text-smoke hover:text-bone",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1">
              <Link
                href="/catalogo"
                className="grid h-10 w-10 place-items-center rounded-sm text-mist transition-colors hover:bg-bone/[0.06] hover:text-bone"
                aria-label="Pesquisar no catálogo"
              >
                <SearchIcon />
              </Link>

              <button
                type="button"
                onClick={openCart}
                className="relative grid h-10 w-10 place-items-center rounded-sm text-mist transition-colors hover:bg-bone/[0.06] hover:text-bone"
                aria-label={`Abrir carrinho${count > 0 ? `, ${count} ${count === 1 ? "artigo" : "artigos"}` : ", vazio"}`}
              >
                <BagIcon />
                {count > 0 && (
                  <span className="technical absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ice px-1 text-[0.625rem] font-semibold text-ink">
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="grid h-10 w-10 place-items-center rounded-sm text-mist transition-colors hover:bg-bone/[0.06] hover:text-bone md:hidden"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              >
                {menuOpen ? (
                  <CloseIcon className="h-5 w-5" />
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                    <path d="M3 7h18M3 12h18M3 17h18" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div
            id="mobile-nav"
            hidden={!menuOpen}
            className="border-t border-bone/10 bg-ink/95 backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Navegação móvel" className="shell flex flex-col py-2">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-b border-bone/[0.06] py-4 text-lg tracking-[-0.02em] text-bone last:border-0"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
      </div>
      {/* spacer matching ticker + header so content never hides underneath */}
      <div aria-hidden className="h-[calc(var(--header-h)+26px)]" />
    </>
  );
}
