import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/store/product-card";
import { Crosshair } from "@/components/ui/marks";
import { listCategories, queryCatalog } from "@/lib/repo/catalog";
import { catalogQuerySchema, sortKeys } from "@/lib/validation";
import type { CatalogQuery } from "@/lib/types";
import { CatalogControls } from "@/components/store/catalog-controls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Catálogo ZERO GRAUS: camisas, polos, calças, blusões, batas, aventais e acessórios de uniforme. Preços em MZN e pedidos preparados por WhatsApp.",
  alternates: { canonical: "/catalogo" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function asArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const parsed = catalogQuerySchema.parse({
    q: typeof params.q === "string" ? params.q : "",
    category: typeof params.categoria === "string" ? params.categoria : null,
    sort: typeof params.ordenar === "string" ? params.ordenar : "newest",
    page: typeof params.pagina === "string" ? params.pagina : 1,
    sizes: asArray(params.tamanho),
    inStockOnly: params.disponivel === "1",
  });

  const query: CatalogQuery = parsed;

  let categories: ReturnType<typeof listCategories> = [];
  let result: Awaited<ReturnType<typeof queryCatalog>> | null = null;
  let failed = false;

  try {
    categories = listCategories();
    result = queryCatalog(query);
  } catch {
    failed = true;
  }

  const activeCategory = categories.find((c) => c.slug === query.category);

  const buildHref = (overrides: Partial<Record<string, string | number | null>>) => {
    const search = new URLSearchParams();
    const q = overrides.q ?? query.q;
    const categoria = overrides.categoria ?? query.category;
    const ordenar = overrides.ordenar ?? query.sort;
    const pagina = overrides.pagina ?? (overrides.ordenar || overrides.categoria || overrides.q ? 1 : query.page);
    if (q) search.set("q", String(q));
    if (categoria) search.set("categoria", String(categoria));
    if (ordenar && ordenar !== "newest") search.set("ordenar", String(ordenar));
    if (pagina && Number(pagina) > 1) search.set("pagina", String(pagina));
    for (const size of query.sizes) search.append("tamanho", size);
    if (query.inStockOnly) search.set("disponivel", "1");
    const qs = search.toString();
    return qs ? `/catalogo?${qs}` : "/catalogo";
  };

  return (
    <div className="shell pb-24 pt-10">
      <nav aria-label="Trilho de navegação" className="technical flex gap-2 text-[0.5625rem] uppercase tracking-[0.16em] text-smoke">
        <Link href="/" className="transition-colors hover:text-bone">
          Início
        </Link>
        <span aria-hidden>/</span>
        <span className="text-mist">Catálogo</span>
        {activeCategory && (
          <>
            <span aria-hidden>/</span>
            <span className="text-bone">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <header className="mt-8 flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="label">Índice</p>
          <h1 className="display mt-3 text-[clamp(2.6rem,7vw,5.6rem)]">
            {activeCategory ? activeCategory.name : "Catálogo"}
          </h1>
          <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-mist">
            {activeCategory?.description ??
              "Todas as peças disponíveis. Cada artigo indica referência, variantes registadas e disponibilidade actualizada pela loja."}
          </p>
        </div>

        <dl className="flex gap-8 border-l border-bone/12 pl-6">
          <div>
            <dt className="label">Artigos</dt>
            <dd className="technical mt-1 text-lg text-bone">
              {result ? String(result.total).padStart(2, "0") : "—"}
            </dd>
          </div>
          <div>
            <dt className="label">Filtros</dt>
            <dd className="technical mt-1 text-lg text-bone">
              {String(
                (query.category ? 1 : 0) +
                  (query.q ? 1 : 0) +
                  query.sizes.length +
                  (query.inStockOnly ? 1 : 0),
              ).padStart(2, "0")}
            </dd>
          </div>
        </dl>
      </header>

      <div className="rule mt-10" />

      <CatalogControls
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, count: c.productCount ?? 0 }))}
        sizes={result?.facets.sizes ?? []}
        active={{ q: query.q, category: query.category, sort: query.sort, sizes: query.sizes, inStockOnly: query.inStockOnly }}
      />

      {failed && (
        <div role="alert" className="mt-10 rounded-sm border border-ember/30 bg-ember/[0.06] px-6 py-10">
          <p className="text-base text-bone">Não foi possível carregar o catálogo.</p>
          <p className="mt-2 text-sm text-smoke">
            O serviço de dados está indisponível. Tente novamente ou contacte a loja.
          </p>
          <Link
            href="/catalogo"
            className="technical mt-4 inline-block text-[0.625rem] uppercase tracking-[0.14em] text-ice hover:underline"
          >
            Recarregar
          </Link>
        </div>
      )}

      {!failed && result && result.items.length === 0 && (
        <div className="mt-16 flex flex-col items-start gap-4 rounded-sm border border-bone/12 bg-carbon px-8 py-16">
          <Crosshair className="text-ice/60" />
          <h2 className="text-2xl tracking-[-0.02em] text-bone">Sem resultados</h2>
          <p className="max-w-[44ch] text-sm leading-relaxed text-smoke">
            {query.q
              ? `Não encontrámos artigos para “${query.q}”. Tente a referência (ex. ZG-CML-01) ou remova filtros.`
              : "Nenhum artigo corresponde aos filtros selecionados. Ajuste a pesquisa ou a disponibilidade."}
          </p>
          <Link
            href="/catalogo"
            className="technical text-[0.625rem] uppercase tracking-[0.14em] text-ice hover:underline"
          >
            Limpar filtros
          </Link>
        </div>
      )}

      {!failed && result && result.items.length > 0 && (
        <>
          {/* Labelled results region: a screen reader hears where the grid
              starts and how many articles it holds before the cards. */}
          {/*
            The grid sits on paper, matching the home page. The cards are built
            for a light ground (ink text, muted meta), so a dark page would make
            every product name invisible.
          */}
          <section aria-labelledby="resultados" className="on-paper mt-10 -mx-[var(--spacing-gutter)] px-[var(--spacing-gutter)] py-12">
            <h2 id="resultados" className="sr-only">
              {result.total} {result.total === 1 ? "artigo" : "artigos"}
              {result.pageCount > 1 ? `, página ${result.page} de ${result.pageCount}` : ""}
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {result.items.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          </section>

          {result.pageCount > 1 && (
            <nav aria-label="Paginação" className="mt-16 flex items-center justify-between border-t border-bone/10 pt-6">
              <div className="technical text-[0.625rem] uppercase tracking-[0.14em] text-smoke">
                Página {result.page} de {result.pageCount}
              </div>
              <div className="flex items-center gap-2">
                {result.page > 1 ? (
                  <Link
                    href={buildHref({ pagina: result.page - 1 })}
                    className="technical rounded-xs border border-bone/15 px-3 py-2 text-[0.625rem] uppercase tracking-[0.14em] text-mist transition-colors hover:border-bone/40 hover:text-bone"
                  >
                    Anterior
                  </Link>
                ) : (
                  <span className="technical rounded-xs border border-bone/[0.06] px-3 py-2 text-[0.625rem] uppercase tracking-[0.14em] text-smoke/40">
                    Anterior
                  </span>
                )}

                <div className="hidden gap-1 sm:flex">
                  {Array.from({ length: result.pageCount }, (_, i) => i + 1).map((page) => (
                    <Link
                      key={page}
                      href={buildHref({ pagina: page })}
                      aria-current={page === result.page ? "page" : undefined}
                      className={
                        page === result.page
                          ? "technical grid h-9 w-9 place-items-center rounded-xs bg-bone text-[0.6875rem] text-ink"
                          : "technical grid h-9 w-9 place-items-center rounded-xs text-[0.6875rem] text-smoke transition-colors hover:bg-bone/[0.08] hover:text-bone"
                      }
                    >
                      {page}
                    </Link>
                  ))}
                </div>

                {result.page < result.pageCount ? (
                  <Link
                    href={buildHref({ pagina: result.page + 1 })}
                    className="technical rounded-xs border border-bone/15 px-3 py-2 text-[0.625rem] uppercase tracking-[0.14em] text-mist transition-colors hover:border-bone/40 hover:text-bone"
                  >
                    Seguinte
                  </Link>
                ) : (
                  <span className="technical rounded-xs border border-bone/[0.06] px-3 py-2 text-[0.625rem] uppercase tracking-[0.14em] text-smoke/40">
                    Seguinte
                  </span>
                )}
              </div>
            </nav>
          )}
        </>
      )}

      <p className="technical mt-16 text-[0.5625rem] uppercase leading-relaxed tracking-[0.14em] text-smoke">
        {sortKeys.length} ordenações disponíveis
        {/* Only claim demo imagery when this page actually contains some. */}
        {result?.items.some((item) => item.isDemo) ? " · imagens de demonstração" : ""} · preços
        em MZN, sujeitos a confirmação pela loja
      </p>
    </div>
  );
}
