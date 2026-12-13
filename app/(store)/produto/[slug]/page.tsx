import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { formatMZNDetailed } from "@/lib/money";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductCard } from "@/components/store/product-card";
import { Crosshair, WhatsAppIcon } from "@/components/ui/marks";
import { ButtonLink } from "@/components/ui/button";
import { absoluteUrl, SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Artigo não encontrado", robots: { index: false, follow: false } };
  }

  const title = `${product.name} · ${product.sku}`;
  const description =
    product.description.length > 20
      ? product.description.slice(0, 155)
      : `${product.name} — ZERO GRAUS UNIFORMES. Preço em MZN, variantes e disponibilidade. Pedido preparado por WhatsApp.`;

  return {
    title,
    description,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: absoluteUrl(`/produto/${product.slug}`),
      images: product.primaryImage
        ? [{ url: product.primaryImage, alt: `${product.name} — ficha técnica` }]
        : [{ url: "/opengraph-image" }],
    },
    // Demo articles must not be indexed as real commercial listings.
    robots: product.isDemo ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);
  const settings = getSettings();
  const whatsapp = settings.whatsappEffective;

  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[];
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))] as string[];
  const soldOut = product.variants.length > 0 && product.variants.every((v) => !v.isAvailable);

  const jsonLd =
    !product.isDemo && product.status === "published"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku: product.sku,
          description: product.description,
          image: product.primaryImage ? absoluteUrl(product.primaryImage) : undefined,
          brand: { "@type": "Brand", name: SITE.name },
          offers: {
            "@type": "Offer",
            priceCurrency: "MZN",
            price: (product.basePrice / 100).toFixed(2),
            availability: soldOut
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
            url: absoluteUrl(`/produto/${product.slug}`),
          },
        }
      : null;

  const cover = product.images[0] ?? null;

  return (
    <div className="shell pb-24 pt-8">
      {jsonLd && (
        <script
          type="application/ld+json"
          // Static, server-generated object from validated DB fields.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <nav
        aria-label="Trilho de navegação"
        className="technical flex flex-wrap items-center gap-2 text-[0.5625rem] uppercase tracking-[0.16em] text-smoke"
      >
        <Link href="/" className="transition-colors hover:text-bone">
          Início
        </Link>
        <span aria-hidden>/</span>
        <Link href="/catalogo" className="transition-colors hover:text-bone">
          Catálogo
        </Link>
        {product.categorySlug && (
          <>
            <span aria-hidden>/</span>
            <Link
              href={`/catalogo?categoria=${product.categorySlug}`}
              className="transition-colors hover:text-bone"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <span aria-hidden>/</span>
        <span className="text-mist">{product.sku}</span>
      </nav>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        {/* ------------------------------ gallery ---------------------------- */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-graphite">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.imageUrl}
                alt={cover.altText || `${product.name} — imagem do artigo`}
                className="h-full w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="grid h-full place-items-center">
                <div className="text-center">
                  <Crosshair className="mx-auto text-ice/50" />
                  <p className="technical mt-3 text-[0.625rem] uppercase tracking-[0.14em] text-smoke">
                    fotografia pendente
                  </p>
                </div>
              </div>
            )}

            {/* Only a demo plate may be labelled as one — real photography
                must never carry a disclaimer that says it is fake. */}
            {product.isDemo && (
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-xs bg-ink/75 px-2 py-1 backdrop-blur-sm">
                <span className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-warn">
                  imagem de demonstração
                </span>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <ul className="mt-3 grid grid-cols-4 gap-3">
              {product.images.map((image) => (
                <li key={image.id} className="relative aspect-square overflow-hidden rounded-xs bg-graphite">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.imageUrl}
                    alt={image.altText}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ------------------------------ details ---------------------------- */}
        <div className="lg:pt-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="technical text-[0.5625rem] uppercase tracking-[0.18em] text-ice/80">
                {product.categoryName ?? "Uniforme"}
              </p>
              <h1 className="mt-2 text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05] tracking-[-0.03em] text-bone">
                {product.name}
              </h1>
            </div>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <p className="technical text-[1.4rem] text-bone">{formatMZNDetailed(product.basePrice)}</p>
            <span className="technical text-[0.625rem] uppercase tracking-[0.14em] text-smoke">
              MZN · estimativa
            </span>
          </div>

          <div className="rule mt-6" />

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <dt className="label">Referência</dt>
              <dd className="technical mt-1 text-sm text-bone">{product.sku}</dd>
            </div>
            <div>
              <dt className="label">Disponibilidade</dt>
              <dd className="mt-1 text-sm">
                {soldOut ? (
                  <span className="text-ember">Esgotado</span>
                ) : (
                  <>
                    {/* We do know the variant matrix, so say "available" rather
                        than "unknown" — but keep the caveat, because stock is
                        only reserved when the store answers on WhatsApp. */}
                    <span className="text-ok">Disponível</span>
                    <span className="text-smoke"> · confirmação final pela loja</span>
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt className="label">Tamanhos</dt>
              <dd className="technical mt-1 text-sm text-bone">
                {sizes.length > 0 ? sizes.join(" · ") : "Tamanho único"}
              </dd>
            </div>
            <div>
              <dt className="label">Cores</dt>
              <dd className="mt-1 text-sm text-bone">
                {colors.length > 0 ? colors.join(" · ") : "Cor única"}
              </dd>
            </div>
          </dl>

          <div className="mt-8">
            <ProductPurchase
              productId={product.id}
              basePrice={product.basePrice}
              variants={product.variants.map((v) => ({
                id: v.id,
                size: v.size,
                color: v.color,
                colorHex: v.colorHex,
                isAvailable: v.isAvailable,
                stockQuantity: v.stockQuantity,
                priceOverride: v.priceOverride,
              }))}
              soldOut={soldOut}
            />
          </div>

          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                `Olá! Tenho uma dúvida sobre ${product.name} (${product.sku}).`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-11 items-center justify-center gap-2 rounded-sm border border-bone/15 text-sm text-mist transition-colors hover:border-bone/35 hover:text-bone"
            >
              <WhatsAppIcon />
              Perguntar sobre este artigo
            </a>
          )}

          <div className="mt-8 space-y-6">
            <section>
              <h2 className="label">Descrição</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-mist">
                {product.description || "Descrição detalhada a confirmar com a loja."}
              </p>
            </section>

            <section className="rounded-sm border border-bone/12 bg-carbon p-4">
              <h2 className="label">Como funciona o pedido</h2>
              <ol className="mt-3 space-y-2 text-[0.8125rem] leading-relaxed text-smoke">
                <li>1. Escolha tamanho e cor e adicione ao carrinho.</li>
                <li>2. Reveja o resumo — os preços são validados no servidor.</li>
                <li>3. Envie a mensagem preparada para o WhatsApp da loja.</li>
                <li>4. A loja confirma disponibilidade, prazo e entrega.</li>
              </ol>
              <p className="mt-3 text-[0.6875rem] leading-snug text-smoke/80">
                Nenhum pagamento é efectuado neste site.
              </p>
            </section>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="label">Continuação</p>
              <h2 id="relacionados" className="display mt-2 text-[clamp(1.8rem,3.6vw,2.8rem)]">
                Também para equipa
              </h2>
            </div>
            <ButtonLink href="/catalogo" variant="ghost" size="sm">
              Ver catálogo
            </ButtonLink>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
