/**
 * Ordered sizing for children's school uniform.
 *
 * Two ladders are in use and they must never be mixed up:
 *
 *   • by age   — "4", "6", "8", "10", "12", "14", "16" (the default)
 *   • by height — "104", "110", "116", … in centimetres, for parents who know
 *     their child's height rather than their age
 *
 * A numeric string alone cannot tell age from height, so the ladder is passed
 * in explicitly wherever both could occur. Where it is not, sizes sort by the
 * rule below: ages first (4–16), heights after (92–176), letter sizes last.
 *
 * Adults' letter sizes (XS–XXL) stay supported because staff uniforms and
 * larger secondary pupils use them, and the admin can add anything.
 */
const LETTER_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

export type SizeLadder = "auto" | "age" | "height";

function letterRank(size: string): number | null {
  const index = LETTER_ORDER.indexOf(size.trim().toUpperCase());
  return index === -1 ? null : index;
}

function numeric(size: string): number | null {
  const trimmed = size.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed.replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

/**
 * Age and height both present: ages are small numbers (2–18), heights are
 * centimetres (86–190). 20 is the dividing line — no child is size "age 20",
 * and no school uniform is sized 20 cm.
 */
const AGE_HEIGHT_SPLIT = 20;

export function compareSizes(a: string, b: string, ladder: SizeLadder = "auto"): number {
  const aLetter = letterRank(a);
  const bLetter = letterRank(b);
  if (aLetter !== null && bLetter !== null) return aLetter - bLetter;
  if (aLetter !== null) return 1;
  if (bLetter !== null) return -1;

  const aNum = numeric(a);
  const bNum = numeric(b);

  if (aNum !== null && bNum !== null) {
    if (ladder === "auto") {
      const aIsAge = aNum <= AGE_HEIGHT_SPLIT;
      const bIsAge = bNum <= AGE_HEIGHT_SPLIT;
      if (aIsAge !== bIsAge) return aIsAge ? -1 : 1;
    }
    return aNum - bNum;
  }

  if (aNum !== null) return -1;
  if (bNum !== null) return 1;

  return a.localeCompare(b, "pt");
}

export function sortSizes(sizes: readonly string[], ladder: SizeLadder = "auto"): string[] {
  return [...sizes].sort((a, b) => compareSizes(a, b, ladder));
}

/**
 * Human label for a size, because "10" alone is ambiguous on a product page.
 * The ladder comes from how the product was configured.
 */
export function labelSize(size: string, ladder: SizeLadder = "auto"): string {
  const value = numeric(size);
  if (value === null) return size;
  if (ladder === "height") return `${size} cm`;
  if (ladder === "age") return `${size} anos`;
  return value <= AGE_HEIGHT_SPLIT ? `${size} anos` : `${size} cm`;
}

/** Range summary for a card: "4–16 anos", "104–152 cm", "XS–XXL". */
export function summariseSizes(sizes: readonly string[], ladder: SizeLadder = "auto"): string {
  if (sizes.length === 0) return "";
  const sorted = sortSizes(sizes, ladder);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const firstLabel = labelSize(first, ladder);
  const lastLabel = labelSize(last, ladder);

  if (sorted.length === 1) return firstLabel;

  // Same unit on both ends: collapse to a range and state it once.
  const firstUnit = firstLabel.replace(first, "").trim();
  const lastUnit = lastLabel.replace(last, "").trim();
  if (firstUnit === lastUnit && firstUnit !== "") {
    return `${first}–${last} ${firstUnit}`;
  }
  return `${firstLabel}–${lastLabel}`;
}
