/** URL-safe slug from a product/category name. Accent-aware for Portuguese. */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function uniqueSlug(base: string, exists: (candidate: string) => boolean): string {
  const root = base || "artigo";
  if (!exists(root)) return root;
  let i = 2;
  while (exists(`${root}-${i}`)) i += 1;
  return `${root}-${i}`;
}

export function isSafeSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;
}
