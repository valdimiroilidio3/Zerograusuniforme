import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { formatMZNDetailed } from "@/lib/money";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductColourProvider } from "@/components/store/product-colour";
import { ColourDetail } from "@/components/store/colour-detail";
import { ProductCard } from "@/components/store/product-card";
import { WhatsAppIcon } from "@/components/ui/marks";
import { ButtonLink } from "@/components/ui/button";
import { absoluteUrl, SITE } from "@/lib/site";
import { labelSize, sortSizes, summariseSizes } from "@/lib/sort-sizes";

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

  const sizes = sortSizes(
    [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[],
  );
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))] as string[];
  const soldOut = product.variants.length > 0 && product.variants.every((v) => !v.isAvailable);

  /*
   * Gallery images, resolved on the server.
   *
   * The photograph base is still derived from the URL because the media
   * pipeline writes `/media/products/<name>-<width>.avif`; the widths come from
   * the stored dimensions so no regex has to guess them. `color` rides along so
   * the gallery can show the chosen colourway.
   */
  const galleryImages = product.images.map((image) => {
    const match = /^\/media\/products\/([a-z0-9-]+)-(\d+)\.(?:avif|webp)$/.exec(image.imageUrl);
    return {
      id: image.id,
      base: match ? `/media/products/${match[1]}` : null,
      url: image.imageUrl,
      alt: image.altText,
      width: image.width ?? null,
      height: image.height ?? null,
      blurData: image.blurData ?? null,
      kind: (match ? "foto" : "ficha") as "foto" | "ficha",
      color: image.color,
    };
  });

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

      {/* Colour selection is shared by the gallery and the picker, so both are
          wrapped here. Initial colour is the only one available, if there is
          exactly one — otherwise the shopper chooses and nothing is assumed. */}
      <ProductColourProvider initial={colors.length === 1 ? colors[0] : null}>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        {/* ------------------------------ gallery ---------------------------- */}
        <div>
          <ProductGallery
            productName={product.name}
            demo={product.isDemo}
            images={galleryImages}
          />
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
              {/* Naming the colour under the title matters more here than on a
                  fashion site: the school list is read "polo, azul-marinho". */}
              <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                {colors.map((name) => (
                  <span
                    key={name}
                    className="technical text-[0.625rem] uppercase tracking-[0.14em] text-smoke"
                  >
                    {name}
                  </span>
                ))}
              </p>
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
                {sizes.length > 0 ? summariseSizes(sizes) : "Tamanho único"}
                <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-smoke">
                  {sizes.map((size) => labelSize(size)).join(" · ")}
                </span>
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
                type: v.type,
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
              {/* The colour's own copy, switched with the swatch. Colour is part
                  of the article, so it gets a paragraph of its own. */}
              <ColourDetail
                options={colors.map((name) => {
                  const variant = product.variants.find((v) => v.color === name);
                  return {
                    name,
                    note: variant?.colorNote ?? null,
                    hex: variant?.colorHex ?? null,
                  };
                })}
              />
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
      </ProductColourProvider>

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="label">Continuação</p>
              <h2 id="relacionados" className="display mt-2 text-[clamp(1.8rem,3.6vw,2.8rem)]">
                Outras peças do uniforme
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
