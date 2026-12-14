import { redirect } from "next/navigation";
// Direct legacy links lead to the current store information.
export default function AboutPage() { redirect("/contacto"); }
