import type { Metadata } from "next";
import Link from "next/link";
import { HeroPhoto } from "@/components/store/three/hero-photo";
import { ProductCard } from "@/components/store/product-card";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight, Crosshair, WhatsAppIcon } from "@/components/ui/marks";
import { listCategories, queryCatalog } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { SITE } from "@/lib/site";
import { STORE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${SITE.shortName}® — ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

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
 * Preload the hero's smallest AVIF.
 *
 * Without this the browser only discovers the image when it parses the <picture>
 * inside the client component, which costs a round trip on the largest element
 * on the page. React renders this into <head>.
 */
function HeroPreload() {
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      imageSrcSet="/media/hero/hero-01-960.avif 960w, /media/hero/hero-01-1600.avif 1600w, /media/hero/hero-01-2400.avif 2400w"
      imageSizes="100vw"
      fetchPriority="high"
    />
  );
}

export default async function HomePage() {
  let categories: ReturnType<typeof listCategories> = [];
  let featured: Awaited<ReturnType<typeof queryCatalog>>["items"] = [];
  let whatsapp: string | null = null;
  let demoMode = false;

  try {
    categories = listCategories();
    featured = queryCatalog(
      { q: "", category: null, sort: "newest", page: 1, sizes: [], inStockOnly: false },
      8,
    ).items;
    whatsapp = getSettings().whatsappEffective;
    demoMode = featured.some((item) => item.isDemo);
  } catch {
    /* rendered with empty states below */
  }

  return (
    <>
      <HeroPreload />
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="relative -mt-[calc(var(--header-h)+26px)] overflow-hidden">
        {/*
          Art direction: the photograph IS the composition. Its subject sits in
          the right third and the left falls to near-black, which is exactly
          where the headline goes. There is no second hero beneath this one —
          a WebGL layer used to sit here, but an art-directed photograph is
          sharper, weighs a fraction as much, and renders on every device, so
          the specimen was removed rather than kept as a parallel path nobody
          would choose.
        */}
        <HeroPhoto />

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(6,6,7,0.96),transparent_58%)]" />

        <div className="shell relative flex min-h-[max(88svh,640px)] flex-col justify-between pb-10 pt-[calc(var(--header-h)+80px)]">
          <div className="pointer-events-none flex items-center justify-between">
            <span className="technical flex items-center gap-2 text-[0.5625rem] uppercase tracking-[0.2em] text-smoke">
              <Crosshair className="text-ice/60" />
              {STORE.city} · MMXXVI
            </span>
            <span className="technical hidden text-[0.5625rem] uppercase tracking-[0.2em] text-smoke sm:block">
              uniformes escolares
            </span>
          </div>

          {/*
            The specimen sits at the horizontal centre of the stage. Headline type
            is offset into the lower-left on large screens so the object keeps a
            clear field, and re-centres on mobile where the 3D layer is absent.
          */}
          <div className="relative mt-16 lg:mt-0 lg:max-w-[36rem] xl:max-w-[40rem]">
            <div>
              <h1 className="display text-[clamp(3.4rem,12.2vw,7.4rem)] text-bone">
                <span className="block">Zero</span>
                <span className="block text-outline">Graus</span>
              </h1>

              <p className="mt-7 max-w-[42ch] text-balance text-[0.9375rem] leading-relaxed text-mist sm:text-base">
                Uniformes escolares desenhados, cortados e produzidos em Moçambique. Camisas, polos,
                calças e saias em tamanhos por idade e por altura — para o ano inteiro de aulas.
              </p>

              <div className="pointer-events-auto mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href="/catalogo" size="lg" className="group">
                  Explorar catálogo
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </ButtonLink>
                {whatsapp ? (
                  <ButtonLink
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="lg"
                  >
                    <WhatsAppIcon />
                    Falar com a loja
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/contacto" variant="secondary" size="lg">
                    Falar com a loja
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </div>

        <dl className="shell relative hidden grid-cols-4 gap-6 border-t border-bone/12 pb-2 pt-5 lg:grid">
          {[
            ["Produção", STORE.city],
            ["Moeda", "MZN"],
            ["Pedidos", "WhatsApp"],
            [
              "Colecções",
              categories.length > 0 ? String(categories.length).padStart(2, "0") : "—",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="label !text-[0.5625rem]">{label}</dt>
              <dd className="technical mt-1 text-[0.8125rem] text-bone">{value}</dd>
            </div>
          ))}
        </dl>

        {/* scroll cue */}
        <div aria-hidden className="shell pointer-events-none relative pb-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-bone/25" />
            <span className="technical text-[0.5625rem] uppercase tracking-[0.2em] text-smoke">
              scroll
            </span>
          </div>
        </div>
      </section>

      {/* ----------------------------- MARQUEE ------------------------------ */}
      <div className="overflow-hidden border-y border-bone/10 bg-carbon py-3">
        <div className="marquee-track flex w-max items-center gap-10">
          {[0, 1].map((group) => (
            <div key={group} className="flex items-center gap-10" aria-hidden={group === 1}>
              {[
                "Desenhado em Moçambique",
                "Tamanho por idade ou altura",
                "Produção local",
                "Reposição planeada",
                "Atendimento directo",
                "Preços em MZN",
              ].map((item) => (
                <span
                  key={item}
                  className="technical flex items-center gap-10 whitespace-nowrap text-[0.625rem] uppercase tracking-[0.2em] text-smoke"
                >
                  {item}
                  <Crosshair className="h-2 w-2 text-ice/40" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------------------------- CATEGORIES ---------------------------- */}
      <section aria-labelledby="coleccoes-title" className="shell py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">01 — Colecções</p>
            <h2 id="coleccoes-title" className="display mt-3 text-[clamp(2.2rem,5.4vw,4.2rem)]">
              Estrutura do uniforme
            </h2>
          </div>
          <Link
            href="/catalogo"
            className="technical group inline-flex items-center gap-2 text-[0.6875rem] uppercase tracking-[0.16em] text-mist transition-colors hover:text-bone"
          >
            Ver catálogo completo
            <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-sm bg-bone/10 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length === 0 && (
            <p className="bg-carbon px-6 py-10 text-sm text-smoke sm:col-span-2 lg:col-span-3">
              Catálogo em preparação. Consulte a loja para disponibilidade.
            </p>
          )}
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/catalogo?categoria=${category.slug}`}
              className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-carbon p-6 transition-colors hover:bg-graphite"
            >
              {category.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={category.imageUrl}
                  alt=""
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-cover opacity-45 transition-[opacity,transform] duration-700 group-hover:scale-[1.04] group-hover:opacity-65"
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className="relative flex items-start justify-between">
                <span className="technical text-[0.5625rem] uppercase tracking-[0.2em] text-ice/70">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Crosshair className="text-bone/30 transition-colors group-hover:text-ice/70" />
              </div>

              <div className="relative">
                <h3 className="text-[1.35rem] leading-tight tracking-[-0.02em] text-bone">
                  {category.name}
                </h3>
                <p className="mt-2 line-clamp-2 max-w-[32ch] text-[0.8125rem] leading-relaxed text-mist/85">
                  {category.description}
                </p>
                <p className="technical mt-4 text-[0.5625rem] uppercase tracking-[0.16em] text-smoke">
                  {category.productCount ?? 0}{" "}
                  {(category.productCount ?? 0) === 1 ? "artigo" : "artigos"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------- FEATURED ----------------------------- */}
      <section aria-labelledby="seleccao-title" className="shell py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">02 — Selecção</p>
            <h2 id="seleccao-title" className="display mt-3 text-[clamp(2.2rem,5.4vw,4.2rem)]">
              Peças em destaque
            </h2>
          </div>
          <p className="max-w-[36ch] text-sm leading-relaxed text-smoke">
            Imagens de demonstração — a fotografia oficial de cada artigo será publicada pela loja.
          </p>
        </div>

        {featured.length === 0 ? (
          <div className="mt-12 rounded-sm border border-bone/12 bg-carbon px-6 py-16 text-center">
            <p className="text-lg text-bone">Catálogo temporariamente vazio.</p>
            <p className="mt-2 text-sm text-smoke">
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
      </section>

      {/* ------------------------------ PROCESS ----------------------------- */}
      <section id="processo" aria-labelledby="processo-title" className="border-y border-bone/10 bg-carbon">
        <div className="shell py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="label">03 — Processo</p>
              <h2 id="processo-title" className="display mt-3 text-[clamp(2.2rem,5.4vw,4.2rem)]">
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

            <ol className="grid gap-px overflow-hidden rounded-sm bg-bone/10 sm:grid-cols-2">
              {PROCESS.map((item) => (
                <li key={item.step} className="bg-carbon p-6">
                  <span className="technical text-[0.5625rem] uppercase tracking-[0.2em] text-ice/70">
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

      {/* ------------------------------- CLOSER ----------------------------- */}
      <section className="shell py-28">
        <div className="relative overflow-hidden rounded-sm border border-bone/12 bg-[radial-gradient(ellipse_at_20%_0%,rgba(169,216,255,0.10),transparent_55%)] px-6 py-16 sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 hidden text-bone/[0.04] sm:block">
            <span className="display text-[16rem] leading-none">0°</span>
          </div>

          <div className="relative max-w-[46ch]">
            <p className="label">04 — Encomendas</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.6vw,3.6rem)]">
              O uniforme da escola, em cada cor da lista
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-mist">
              Encomendas para a família ou para a escola inteira. Cada cor tem a sua descrição e a sua
              ficha técnica, e o tamanho pode ser escolhido por idade ou por altura. Listas de turma e
              prazos de produção combinam-se directamente com a loja.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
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
          <p className="technical mt-6 text-[0.5625rem] uppercase leading-relaxed tracking-[0.14em] text-smoke">
            Modo demonstração activo · artigos, preços e imagens são ilustrativos e não representam o
            catálogo comercial final
          </p>
        )}
      </section>
    </>
  );
}
