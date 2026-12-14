"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { clsx } from "clsx";
import { labelSize, sortSizes } from "@/lib/sort-sizes";
import { CloseIcon, SearchIcon } from "@/components/ui/marks";
import type { SortKey } from "@/lib/types";

interface ControlCategory {
  slug: string;
  name: string;
  count: number;
}

interface ActiveState {
  q: string;
  category: string | null;
  sort: SortKey;
  sizes: string[];
  inStockOnly: boolean;
}

/**
 * Catalogue controls.
 *
 * Filtering is expressed entirely in the URL so results are shareable,
 * bookmarkable, server-rendered and indexable. The search field debounces into
 * a router.replace rather than filtering in memory, keeping one source of truth.
 */
export function CatalogControls({
  categories,
  sizes,
  active,
}: {
  categories: ControlCategory[];
  sizes: string[];
  active: ActiveState;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(active.q);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRender = useRef(true);

  const buildUrl = (overrides: Partial<ActiveState> & { page?: number }) => {
    const next = { ...active, ...overrides };
    const search = new URLSearchParams();
    if (next.q) search.set("q", next.q);
    if (next.category) search.set("categoria", next.category);
    if (next.sort && next.sort !== "newest") search.set("ordenar", next.sort);
    if (overrides.page && overrides.page > 1) search.set("pagina", String(overrides.page));
    for (const size of next.sizes) search.append("tamanho", size);
    if (next.inStockOnly) search.set("disponivel", "1");
    const qs = search.toString();
    return qs ? `/catalogo?${qs}` : "/catalogo";
  };

  const navigate = (overrides: Partial<ActiveState> & { page?: number }) => {
    startTransition(() => router.replace(buildUrl(overrides), { scroll: false }));
  };

  // Debounced search → URL. Skips the initial mount so we never replace the
  // URL the user landed on.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      navigate({ q: search, page: 1 });
    }, 380);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const toggleSize = (size: string) => {
    const nextSizes = active.sizes.includes(size)
      ? active.sizes.filter((s) => s !== size)
      : [...active.sizes, size];
    navigate({ sizes: nextSizes, page: 1 });
  };

  const hasFilters =
    Boolean(active.q) || Boolean(active.category) || active.sizes.length > 0 || active.inStockOnly;

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            Pesquisar por nome ou referência
          </label>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-smoke" />
          <input
            id="catalog-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar nome ou referência (ZG-…)"
            autoComplete="off"
            className="h-11 w-full rounded-sm border border-bone/15 bg-white/[0.03] pl-10 pr-10 text-sm text-bone placeholder:text-smoke/70 transition-colors hover:border-bone/25 focus:border-ice/60 focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar pesquisa"
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-xs text-smoke transition-colors hover:text-bone"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="catalog-sort" className="label !text-[0.625rem]">
            Ordenar
          </label>
          <select
            id="catalog-sort"
            value={active.sort}
            onChange={(event) => navigate({ sort: event.target.value as SortKey, page: 1 })}
            className="h-11 appearance-none rounded-sm border border-bone/15 bg-[#101013] px-3 pr-8 text-sm text-bone transition-colors hover:border-bone/25 focus:border-ice/60 focus:outline-none"
          >
            <option value="newest">Selecção da loja</option>
            <option value="price-asc">Preço: menor primeiro</option>
            <option value="price-desc">Preço: maior primeiro</option>
            <option value="name-asc">Nome: A–Z</option>
          </select>

          <button
            type="button"
            onClick={() => navigate({ inStockOnly: !active.inStockOnly, page: 1 })}
            aria-pressed={active.inStockOnly}
            className={clsx(
              "technical h-11 rounded-sm border px-3 text-[0.625rem] uppercase tracking-[0.12em] transition-colors",
              active.inStockOnly
                ? "border-ice/50 bg-ice/10 text-ice"
                : "border-bone/15 text-mist hover:border-bone/30 hover:text-bone",
            )}
          >
            Só disponíveis
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => navigate({ category: null, page: 1 })}
          aria-pressed={active.category === null}
          className={clsx(
            "technical rounded-xs border px-2.5 py-1.5 text-[0.625rem] uppercase tracking-[0.12em] transition-colors",
            active.category === null
              ? "border-bone bg-bone text-ink"
              : "border-bone/15 text-mist hover:border-bone/35 hover:text-bone",
          )}
        >
          Tudo
        </button>
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() =>
              navigate({ category: active.category === category.slug ? null : category.slug, page: 1 })
            }
            aria-pressed={active.category === category.slug}
            className={clsx(
              "technical rounded-xs border px-2.5 py-1.5 text-[0.625rem] uppercase tracking-[0.12em] transition-colors",
              active.category === category.slug
                ? "border-bone bg-bone text-ink"
                : "border-bone/15 text-mist hover:border-bone/35 hover:text-bone",
            )}
          >
            {category.name}
            <span className="ml-1.5 opacity-50">{category.count}</span>
          </button>
        ))}
      </div>

      {sizes.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-bone/[0.07] pt-3">
          <span className="label !text-[0.5625rem]">Tamanho</span>
          {sortSizes(sizes).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              aria-pressed={active.sizes.includes(size)}
              className={clsx(
                "technical grid h-8 min-w-8 place-items-center rounded-xs border px-2 text-[0.6875rem] transition-colors",
                active.sizes.includes(size)
                  ? "border-bone bg-bone text-ink"
                  : "border-bone/15 text-mist hover:border-bone/35 hover:text-bone",
              )}
            >
              {/* "4" alone is ambiguous on a children's uniform: 4 years or
                  size 4? The unit is the whole point, so it is always shown. */}
              {labelSize(size)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex h-4 items-center gap-3">
        {isPending && (
          <span role="status" className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-smoke">
            a filtrar…
          </span>
        )}
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              startTransition(() => router.replace("/catalogo", { scroll: false }));
            }}
            className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-smoke underline-offset-4 transition-colors hover:text-bone hover:underline"
          >
            limpar filtros
          </button>
        )}
      </div>
    </div>
  );
}
