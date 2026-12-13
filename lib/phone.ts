/**
 * Human-readable formatting for an MSISDN held as digits only.
 *
 * Storage and links always use plain digits (`258840000000`) — that is what
 * wa.me needs. Displaying those digits raw reads like a database value, so the
 * footer groups them the way a person would write them down.
 *
 * Formatting is presentation only; it never touches the number used to build
 * links.
 */
export function formatPhoneDisplay(digits: string): string {
  const clean = digits.replace(/\D/g, "");
  if (clean === "") return "";

  // Mozambique: 258 + 9 digits. Rendered as +258 84 000 0000.
  if (clean.length === 12 && clean.startsWith("258")) {
    const local = clean.slice(3);
    return `+258 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
  }

  // Any other international number: assume a 1-3 digit country code and group
  // the subscriber number in threes. Unopinionated, but never merges the prefix
  // into the national number (which made "+351912…" look like one long code).
  if (clean.length > 9) {
    const code = clean.slice(0, clean.length > 11 ? 3 : 2);
    const rest = clean.slice(code.length);
    const groups = rest.match(/.{1,3}/g) ?? [rest];
    return `+${code} ${groups.join(" ")}`;
  }

  return `+${clean}`;
}

/** Ready-to-paste wa.me href component text, digits only. */
export function whatsappDigits(digits: string): string {
  return digits.replace(/\D/g, "");
}
