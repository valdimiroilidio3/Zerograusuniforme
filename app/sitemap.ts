import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ["", "/catalogo", "/contacto"].map(path => ({ url: `${base}${path}`, changeFrequency: "monthly", priority: path ? 0.7 : 1 }));
}
