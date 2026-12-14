import { redirect } from "next/navigation";
// Legacy demo product links must not expose unverified prices or variants.
export default function LegacyProductPage() { redirect("/catalogo"); }
