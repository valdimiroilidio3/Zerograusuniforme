/**
 * Garment sizes need domain ordering, not lexicographic ordering:
 * alphabetical sort gives 36, 38, 40, 42, 44, 46 → correct, but also
 * L, M, S, XL, XS, XXL → wrong, and 44, 46, 36 → wrong when mixed.
 *
 * Rules: recognised letter sizes first in canonical order (XS→3XL), then
 * numeric sizes ascending, then anything else alphabetically.
 */
const LETTER_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

function letterRank(size: string): number | null {
  const index = LETTER_ORDER.indexOf(size.trim().toUpperCase());
  return index === -1 ? null : index;
}

export function compareSizes(a: string, b: string): number {
  const aRank = letterRank(a);
  const bRank = letterRank(b);
  if (aRank !== null && bRank !== null) return aRank - bRank;
  if (aRank !== null) return -1;
  if (bRank !== null) return 1;

  const aNum = Number(a);
  const bNum = Number(b);
  const aIsNum = Number.isFinite(aNum) && a.trim() !== "";
  const bIsNum = Number.isFinite(bNum) && b.trim() !== "";
  if (aIsNum && bIsNum) return aNum - bNum;
  if (aIsNum) return -1;
  if (bIsNum) return 1;

  return a.localeCompare(b, "pt");
}

export function sortSizes(sizes: readonly string[]): string[] {
  return [...sizes].sort(compareSizes);
}
