import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Rendered per request, not prerendered.
 *
 * As a static route this was baked at build time, so Host and Sitemap froze to
 * whatever NEXT_PUBLIC_SITE_URL was during `next build` — a build made in CI
 * without the variable would publish `Host: http://localhost:3000` to
 * production while the (dynamic) sitemap carried the real domain. Resolving at
 * request time keeps both honest and lets the origin change without a rebuild.
 */
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/carrinho/confirmacao"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
