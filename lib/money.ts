/**
 * Monetary utilities.
 *
 * Commercial rule (docs/DATA-MODEL.md): every price is stored and transmitted
 * as an INTEGER NUMBER OF CENTS in MZN. Floats never represent money anywhere
 * in this codebase. All arithmetic is integer arithmetic; formatting is the
 * only place decimals appear.
 */
export const CURRENCY = "MZN" as const;

/**
 * Formatting is done by hand rather than via Intl.
 *
 * Intl's pt-PT output depends on the ICU build: browsers group "2450" as
 * "2450" (CLDR minimumGroupingDigits=2 for pt) while some Node builds emit
 * "2 450", and the separator itself varies (U+00A0 vs U+202F). A price that
 * renders differently server-side and client-side is a hydration mismatch and,
 * worse, an ambiguous figure on a commercial document. Meticais amounts are
 * always three-significant-digit grouped, so we normalise deliberately:
 *   "2 450 MT" · "1 250 000 MT" · "123,45 MT"
 * using a regular space, which survives WhatsApp, copy/paste and screen readers.
 */
const GROUP_SEPARATOR = "\u00a0"; // no-break space: renders identically everywhere
const DECIMAL_SEPARATOR = ",";

function group(value: number): string {
  const digits = String(Math.trunc(value));
  const sign = digits.startsWith("-") ? "-" : "";
  const body = sign ? digits.slice(1) : digits;
  let out = "";
  for (let i = 0; i < body.length; i += 1) {
    if (i > 0 && (body.length - i) % 3 === 0) out += GROUP_SEPARATOR;
    out += body[i];
  }
  return sign + out;
}

export function isIntCents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/** Formats integer cents as "2 450 MT" (whole meticais) — catalogue default. */
export function formatMZN(cents: number): string {
  if (!isIntCents(cents)) throw new RangeError(`Invalid cents value: ${String(cents)}`);
  // Round half-up on the cent boundary so 249999 never shows as "2 450".
  const meticais = Math.floor(cents / 100 + 0.5);
  return `${group(meticais)}${GROUP_SEPARATOR}MT`;
}

/** Formats integer cents as "2 450,00 MT" — cart / order summary default. */
export function formatMZNDetailed(cents: number): string {
  if (!isIntCents(cents)) throw new RangeError(`Invalid cents value: ${String(cents)}`);
  const whole = Math.floor(cents / 100);
  const fraction = String(cents % 100).padStart(2, "0");
  return `${group(whole)}${DECIMAL_SEPARATOR}${fraction}${GROUP_SEPARATOR}MT`;
}

/**
 * Plain-text variant used inside the WhatsApp message, where a literal
 * non-breaking space is preferable to a newline risk but still groups digits.
 * Some WhatsApp clients collapse NBSP inconsistently, so the message formatter
 * uses a normal space.
 */
export function formatMZNChat(cents: number): string {
  return formatMZNDetailed(cents).replace(/\u00a0/g, " ");
}

/** Plain integer cents → number of meticais, for form inputs & WhatsApp. */
export function centsToMeticais(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Parses an operator-typed price (e.g. "1 250,50", "1250.5", "2 400") into
 * integer cents. Rejects negatives, garbage and >4 decimal fraction digits.
 * Returns null when the input cannot be interpreted — callers must surface
 * a field-level validation error rather than defaulting to zero.
 */
export function parsePriceToCents(raw: string): number | null {
  const cleaned = raw.replace(/[\s\u00a0]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,4})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  const remainder = Number((frac + "000").slice(2, 4));
  const rounded = remainder >= 50 ? cents + 1 : cents;
  return Number.isSafeInteger(rounded) ? rounded : null;
}

export function multiply(cents: number, qty: number): number {
  if (!isIntCents(cents) || !Number.isInteger(qty) || qty < 1) {
    throw new RangeError("multiply() requires integer cents and qty >= 1");
  }
  const total = cents * qty;
  if (!Number.isSafeInteger(total)) throw new RangeError("Monetary overflow");
  return total;
}

export function sum(values: readonly number[]): number {
  return values.reduce((acc, v) => {
    if (!isIntCents(v)) throw new RangeError("sum() received a non-integer-cents value");
    return acc + v;
  }, 0);
}
