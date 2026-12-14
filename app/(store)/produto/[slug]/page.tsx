import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AGE_LABELS, findQuotedProduct } from "@/lib/quotation";
import { ProductActions } from "@/components/catalog/product-actions";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({params}: Props): Promise<Metadata> { const {slug} = await params; const product = findQuotedProduct(slug); return {title: product?.name ?? "Produto não encontrado", robots: {index:false,follow:true}}; }
export default async function ProductPage({params}: Props) {
  const {slug} = await params; const product = findQuotedProduct(slug); if (!product) redirect("/catalogo");
  return <div className="bg-[#faf9f6] text-[#102e42]"><div className="shell py-12 sm:py-20"><nav className="text-xs text-[#65787d]"><Link href="/catalogo" className="underline">Catálogo</Link> / {product.category} / {product.name}</nav><div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16"><div><div className="relative aspect-[4/5] overflow-hidden bg-[#e5e8e7]">{product.image ? <Image src={product.image} alt={`Ilustração de ${product.name}`} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-3 text-[#687b80]"><span className="font-serif text-6xl">0°</span><span className="text-xs uppercase tracking-widest">Fotografia em preparação</span></div>}</div><p className="mt-3 text-xs text-[#5e737a]">{product.image ? "Imagem gerada, apenas ilustrativa. Confirme os detalhes com a loja." : "Fotografia não disponível. Contacte a loja para saber mais."}</p></div><div><p className="text-xs uppercase tracking-[.2em] text-[#4f7c91]">{product.category} / Cotação 2026</p><h1 className="mt-5 font-serif text-[clamp(2.7rem,5vw,5rem)] leading-[1.05]">{product.name}</h1><p className="mt-5 max-w-lg text-sm leading-7 text-[#51666d]">Consulte a cotação por faixa e indique o tamanho pretendido. A disponibilidade e o preço final são confirmados pela loja.</p><dl className="mt-8 border-t border-[#d7dfdd]">{AGE_LABELS.map((label,i)=><div className="flex justify-between gap-4 border-b border-[#d7dfdd] py-3 text-sm" key={label}><dt>{label}</dt><dd className="text-right font-medium">{product.prices[i]}{product.prices[i] !== "Consultar" ? " MZN" : ""}</dd></div>)}</dl><ProductActions product={product}/></div></div></div></div>;
}
