import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Hero } from "@/components/store/hero";
import { NextIntake } from "@/components/store/next-intake";
import { Lookbook } from "@/components/store/lookbook";
import { NotifyBand } from "@/components/store/notify-band";
import { ProductCard } from "@/components/store/product-card";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight } from "@/components/ui/marks";
import { listCategories, queryCatalog } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${SITE.shortName}® — ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

/**
 * Next intake date.
 *
 * A countdown needs a real target or it is theatre. This is the date the shop
 * closes orders for the coming school term, kept as one constant so it can be
 * moved without touching the component.
 */
const NEXT_INTAKE = "2027-01-15";

const PROCESS = [
  {
    step: "01",
    title: "Explore o catálogo",
    body: "Filtre por categoria, tamanho e disponibilidade. Cada artigo tem referência própria para facilitar a conversa com a loja.",
  },
  {
    step: "02",
    title: "Monte o pedido",
    body: "Escolha tamanho e cor, defina quantidades. O carrinho valida preços e disponibilidade no servidor antes de avançar.",
  },
  {
    step: "03",
    title: "Envie por WhatsApp",
    body: "O site prepara a mensagem com referências, variantes e totais. Nada é enviado automaticamente — confirma você.",
  },
  {
    step: "04",
    title: "Confirme com a loja",
    body: "A equipa confirma disponibilidade, prazo e forma de entrega. Só depois o pedido é considerado fechado.",
  },
];

/**
 * Hero stills, read from the generated manifest.
 *
 * Reading the manifest (rather than hard-coding three filenames) means adding a
 * `hero-04.webp` master and running `npm run images` is enough to extend the
 * rotation — no code change, and no silent reference to a file that is not
 * there.
 */
const HERO_ALTS = [
  "Camisa de uniforme escolar suspensa sobre fundo escuro",
  "Conjunto de uniforme: camisa branca, saia azul e polo verde",
  "Saia pregueada azul e camisa branca em cabides",
];

function heroStills(): { base: string; poster: string; alt: string }[] {
  const alts = HERO_ALTS;
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "public", "media", "manifest.json"), "utf8"),
    ) as { hero?: { base: string; poster: string }[] };
    return (manifest.hero ?? []).slice(0, 4).map((entry, index) => ({
      base: entry.base,
      poster: entry.poster,
      alt: alts[index] ?? "Uniforme escolar ZERO GRAUS",
    }));
  } catch {
    // A missing manifest must not cost the homepage its photograph. This is the
    // still the page preloads, so it is the one guaranteed to be on disk.
    return [
      {
        base: "/media/hero/hero-01",
        poster: "/media/hero/hero-01-poster.webp",
        alt: HERO_ALTS[0],
      },
    ];
  }
}

/**
 * Preload the hero's smallest AVIF.
 *
 * The hero is the largest element on the page and its picture lives inside a
 * server component, but the browser still only discovers it after parsing the
 * markup. A preload in <head> removes that round trip.
 */
function HeroPreload() {
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      imageSrcSet="/media/hero/hero-01-960.avif 960w, /media/hero/hero-01-1600.avif 1600w"
      imageSizes="100vw"
      fetchPriority="high"
    />
  );
}

export default async function HomePage() {
  let categories: ReturnType<typeof listCategories> = [];
  let featured: Awaited<ReturnType<typeof queryCatalog>>["items"] = [];
  let totalProducts = 0;
  let whatsapp: string | null = null;
  let demoMode = false;

  try {
    categories = listCategories();
    const page = queryCatalog(
      { q: "", category: null, sort: "newest", page: 1, sizes: [], inStockOnly: false },
      8,
    );
    featured = page.items;
    totalProducts = page.total;
    whatsapp = getSettings().whatsappEffective;
    demoMode = featured.some((item) => item.isDemo);
  } catch {
    /* rendered with empty states below */
  }

  /*
   * Lookbook images come from the catalogue itself, not from a separate set.
   * A lookbook that shows garments you cannot buy is decoration; these are
   * photographs the shopper can click through to.
   */
  const lookbook = featured
    .filter((item) => item.photo)
    .slice(0, 2)
    .map((item) => ({
      src: `${item.photo!.base}-840.webp`,
      alt: `${item.name} — uniforme escolar`,
    }));

  return (
    <>
      <HeroPreload />

      <Hero whatsapp={whatsapp} productCount={totalProducts} images={heroStills()} />

      <div className="bg-ink pb-8">
        <NextIntake target={NEXT_INTAKE} label="Próxima entrada · listas de turma" />
      </div>

      {/* ---------------------------- COLEÇÇÕES ---------------------------- */}
      <section id="coleccoes" aria-labelledby="coleccoes-title" className="on-paper">
        <div className="shell py-20 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label">01 — Peças</p>
              <h2
                id="coleccoes-title"
                className="display mt-3 text-[clamp(2.2rem,5.6vw,4.4rem)] text-graphite-ink"
              >
                Estrutura do uniforme
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="technical group inline-flex min-h-[32px] items-center gap-2 border-b border-graphite-ink/30 pb-1 text-[0.6875rem] uppercase tracking-[0.16em] text-graphite-ink transition-colors hover:border-graphite-ink"
            >
              Ver tudo
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Six tiles, each a category. The first two are wider so the block
              does not read as a uniform grid of equals — the two categories
              that carry most of a uniform list come first. */}
          <div className="mt-12 grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {categories.length === 0 && (
              <p className="text-sm text-paper-muted sm:col-span-2 lg:col-span-3">
                Catálogo em preparação. Consulte a loja para disponibilidade.
              </p>
            )}
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/catalogo?categoria=${category.slug}`}
                className="group relative flex flex-col"
              >
                {/*
                  The category plates are technical sheets: they carry their own
                  type and a dark ground. Cropping them into a landscape tile
                  cuts the wordmark in half and leaves a dark rectangle floating
                  on paper — so they are shown whole (`object-contain`) on their
                  own ground, and a category without a plate falls back to the
                  same ground rather than to a light box.
                */}
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-carbon">
                  {category.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.imageUrl}
                      alt=""
                      aria-hidden
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                    />
                  ) : (
                    <span className="label text-bone/45">{category.name}</span>
                  )}
                  <span className="technical absolute left-3 top-3 bg-paper/90 px-2 py-1 text-[0.5625rem] tracking-[0.18em] text-graphite-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-[1.0625rem] leading-tight tracking-[-0.01em] text-graphite-ink">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 max-w-[36ch] text-[0.8125rem] leading-relaxed text-paper-muted">
                      {category.description}
                    </p>
                  </div>
                  <span className="technical shrink-0 text-[0.5625rem] uppercase tracking-[0.14em] text-paper-muted">
                    {category.productCount ?? 0}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- DESTAQUES ---------------------------- */}
      <section id="destaques" aria-labelledby="seleccao-title" className="on-paper pb-20 sm:pb-24">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6 border-t border-graphite-ink/15 pt-10">
            <div>
              <p className="label">02 — Destaques</p>
              <h2
                id="seleccao-title"
                className="display mt-3 text-[clamp(2.2rem,5.6vw,4.4rem)] text-graphite-ink"
              >
                Peças em destaque
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="technical group inline-flex min-h-[32px] items-center gap-2 border-b border-graphite-ink/30 pb-1 text-[0.6875rem] uppercase tracking-[0.16em] text-graphite-ink transition-colors hover:border-graphite-ink"
            >
              Ver tudo
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="mt-12 border border-graphite-ink/15 px-6 py-16 text-center">
              <p className="text-lg text-graphite-ink">Catálogo temporariamente vazio.</p>
              <p className="mt-2 text-sm text-paper-muted">
                Estamos a preparar a colecção. Contacte a loja para encomendas urgentes.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {featured.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 2} />
              ))}
            </div>
          )}

          {demoMode && (
            <p className="technical mt-10 text-[0.5625rem] uppercase leading-relaxed tracking-[0.14em] text-paper-muted">
              Imagens de demonstração · a fotografia oficial de cada artigo é publicada pela loja
            </p>
          )}
        </div>
      </section>

      {/* ----------------------------- LOOKBOOK ---------------------------- */}
      <div id="lookbook">
        <Lookbook images={lookbook} />
      </div>

      {/* ------------------------------ PROCESSO ---------------------------- */}
      <section
        id="processo"
        aria-labelledby="processo-title"
        className="border-b border-bone/10 bg-carbon"
      >
        <div className="shell py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="label">03 — Processo</p>
              <h2
                id="processo-title"
                className="display mt-3 text-[clamp(2.2rem,5.4vw,4.2rem)] text-bone"
              >
                Do catálogo ao pedido
              </h2>
              <p className="mt-6 max-w-[40ch] text-sm leading-relaxed text-mist">
                O site não processa pagamentos nem fecha pedidos sozinho. Prepara a informação, o
                cliente envia por WhatsApp e a loja confirma — sem intermediários nem surpresas.
              </p>
              <div className="mt-8">
                <ButtonLink href="/sobre#processo" variant="secondary" size="md">
                  Como funciona
                  <ArrowRight />
                </ButtonLink>
              </div>
            </div>

            <ol className="grid gap-px overflow-hidden bg-bone/10 sm:grid-cols-2">
              {PROCESS.map((item) => (
                <li key={item.step} className="bg-carbon p-6">
                  <span className="technical text-[0.5625rem] uppercase tracking-[0.2em] text-signal">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base tracking-[-0.015em] text-bone">{item.title}</h3>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-smoke">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <NotifyBand whatsapp={whatsapp} />

      {/* ------------------------------ ENCOMENDA --------------------------- */}
      <section id="encomenda" className="shell py-20 sm:py-24">
        <div className="grid gap-10 border-t border-bone/10 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="label">04 — Encomendas</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.8vw,3.8rem)] text-bone">
              O uniforme da escola,
              <br />
              em cada cor da lista
            </h2>
          </div>
          <div>
            <p className="max-w-[46ch] text-sm leading-relaxed text-mist">
              Encomendas para a família ou para a escola inteira. Cada cor tem a sua descrição e a
              sua ficha técnica, e o tamanho pode ser escolhido por idade ou por altura. Listas de
              turma e prazos de produção combinam-se directamente com a loja.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/catalogo" size="lg">
                Ver catálogo
                <ArrowRight />
              </ButtonLink>
              <ButtonLink href="/contacto" variant="secondary" size="lg">
                Contactar a loja
              </ButtonLink>
            </div>
          </div>
        </div>

        {demoMode && (
          <p className="technical mt-10 text-[0.5625rem] uppercase leading-relaxed tracking-[0.14em] text-smoke">
            Modo demonstração activo · artigos, preços e imagens são ilustrativos e não representam o
            catálogo comercial final
          </p>
        )}
      </section>
    </>
  );
}
