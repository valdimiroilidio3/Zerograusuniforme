import type { MetadataRoute } from "next";
import { listCategories, queryCatalog } from "@/lib/repo/catalog";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Sitemap. Demo articles are excluded: they are `noindex` and must not appear
 * in search results as if they were the store's real catalogue.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/catalogo`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/sobre`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contacto`, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const categories = listCategories();
    const catalogue = queryCatalog(
      { q: "", category: null, sort: "newest", page: 1, sizes: [], inStockOnly: false },
      200,
    );

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${base}/catalogo?categoria=${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const productRoutes: MetadataRoute.Sitemap = catalogue.items
      .filter((item) => !item.isDemo)
      .map((item) => ({
        url: `${base}/produto/${item.slug}`,
        lastModified: item.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
