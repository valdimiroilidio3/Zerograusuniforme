import { redirect } from "next/navigation";
// The storefront is a catalogue; enquiries go directly to WhatsApp.
export default function LegacyCartPage() { redirect("/catalogo"); }
