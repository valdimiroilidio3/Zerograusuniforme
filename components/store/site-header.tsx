"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { useCart } from "./cart-provider";
import { BagIcon, CloseIcon, SearchIcon, Wordmark } from "@/components/ui/marks";

/**
 * Storefront header.
 *
 * Three groups, as on the reference: wordmark, a nav that leans left, and the
 * utility cluster on the right ending in a solid signal-green CTA. The CTA is
 * "Falar com a loja" rather than a fashion-site button because that is the one
 * action the shop actually wants — it is a WhatsApp store.
 *
 * Navigation reveals a panel rather than navigating to a dropdown route; the
 * categories come in as a prop from the server layout so the panel has real
 * content and no extra request.
 */
export function SiteHeader({
  demoMode = false,
  categories = [],
}: {
  demoMode?: boolean;
  categories?: { name: string; slug: string }[];
}) {
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const pathname = usePathname();
  const shopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setShopOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !shopOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setShopOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, shopOpen]);

  // Click outside closes the shop panel; a menu that only closes on Escape
  // traps a mouse user in it.
  useEffect(() => {
    if (!shopOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (shopRef.current && !shopRef.current.contains(event.target as Node)) {
        setShopOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [shopOpen]);

  // WCAG 2.2 SC 2.5.8: a text link can look small but must have a 24px-tall
  // hit area. `inline-flex` + min-height gives that without changing the type.
  const navLink =
    "technical inline-flex min-h-[40px] items-center text-[0.6875rem] uppercase tracking-[0.16em] transition-colors";

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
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
              ? "border-b border-bone/10 bg-ink/90 backdrop-blur-xl"
              : "border-b border-transparent bg-transparent",
          )}
        >
          <div className="shell flex h-[var(--header-h)] items-center gap-6">
            <Link
              href="/"
              className="group flex min-h-[40px] shrink-0 items-center gap-2"
              aria-label="ZERO GRAUS — início"
            >
              <Wordmark className="text-[1.4rem] text-bone transition-opacity group-hover:opacity-85" />
            </Link>

            {/* ----------------------------- nav ---------------------------- */}
            <nav aria-label="Navegação principal" className="ml-6 hidden items-center gap-7 md:flex">
              <div ref={shopRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShopOpen((prev) => !prev)}
                  aria-expanded={shopOpen}
                  aria-controls="shop-panel"
                  className={clsx(
                    navLink,
                    "inline-flex items-center gap-1.5",
                    shopOpen || pathname.startsWith("/catalogo")
                      ? "text-bone"
                      : "text-smoke hover:text-bone",
                  )}
                >
                  Loja
                  <svg
                    viewBox="0 0 24 24"
                    className={clsx(
                      "h-3 w-3 transition-transform duration-300",
                      shopOpen && "rotate-180",
                    )}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden
                  >
                    <path d="M5 9l7 7 7-7" />
                  </svg>
                </button>

                <div
                  id="shop-panel"
                  hidden={!shopOpen}
                  className="absolute left-0 top-[calc(100%+14px)] w-[min(30rem,80vw)] border border-bone/12 bg-carbon p-6 shadow-pop"
                >
                  <p className="label">Categorias</p>
                  <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {categories.map((category) => (
                      <li key={category.slug}>
                        <Link
                          href={`/catalogo?categoria=${category.slug}`}
                          className="inline-flex min-h-[32px] items-center text-sm text-mist transition-colors hover:text-bone"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/catalogo"
                    className="technical mt-5 inline-flex min-h-[32px] items-center border-b border-signal/50 pb-1 text-[0.625rem] uppercase tracking-[0.16em] text-signal"
                  >
                    Ver o catálogo completo
                  </Link>
                </div>
              </div>

              {[
                { href: "/catalogo", label: "Colecções" },
                { href: "/sobre", label: "Sobre" },
                { href: "/contacto", label: "Contacto" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    navLink,
                    pathname === item.href ? "text-bone" : "text-smoke hover:text-bone",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* -------------------------- utilities ------------------------- */}
            <div className="ml-auto flex items-center gap-1">
              <Link
                href="/catalogo"
                className="grid h-10 w-10 place-items-center text-mist transition-colors hover:text-bone"
                aria-label="Pesquisar no catálogo"
              >
                <SearchIcon />
              </Link>

              <button
                type="button"
                onClick={openCart}
                className="relative grid h-10 w-10 place-items-center text-mist transition-colors hover:text-bone"
                aria-label={`Abrir carrinho${count > 0 ? `, ${count} ${count === 1 ? "artigo" : "artigos"}` : ", vazio"}`}
              >
                <BagIcon />
                {count > 0 && (
                  <span className="technical absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-signal px-1 text-[0.625rem] font-semibold text-signal-ink">
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </button>

              <Link
                href="/contacto"
                className="technical ml-2 hidden shrink-0 bg-signal px-5 py-2.5 text-[0.625rem] uppercase tracking-[0.16em] text-signal-ink transition-colors hover:bg-signal/90 lg:block"
              >
                Falar com a loja
              </Link>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="grid h-10 w-10 place-items-center text-mist transition-colors hover:text-bone md:hidden"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              >
                {menuOpen ? (
                  <CloseIcon className="h-5 w-5" />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    aria-hidden
                  >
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
              {[
                { href: "/catalogo", label: "Loja" },
                { href: "/catalogo", label: "Colecções" },
                { href: "/sobre", label: "Sobre" },
                { href: "/contacto", label: "Contacto" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="border-b border-bone/[0.06] py-4 text-lg tracking-[-0.02em] text-bone last:border-0"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contacto"
                className="technical mt-3 mb-3 bg-signal px-4 py-3 text-center text-[0.6875rem] uppercase tracking-[0.16em] text-signal-ink"
              >
                Falar com a loja
              </Link>
            </nav>
          </div>
        </header>
      </div>

      {/* Spacer so content never hides under the fixed header. */}
      <div aria-hidden className="h-[calc(var(--header-h)+26px)]" />
    </>
  );
}
