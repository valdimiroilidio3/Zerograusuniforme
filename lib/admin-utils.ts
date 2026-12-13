import { slugify } from "./slug";

/** Preview of the URL a product will get. */
export function slugPreview(nameOrSlug: string): string {
  const slug = slugify(nameOrSlug);
  return `/produto/${slug || "…"}`;
}
