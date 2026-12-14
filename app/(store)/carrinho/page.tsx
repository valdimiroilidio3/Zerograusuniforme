import type { Metadata } from "next";
import { EnquiryCart } from "@/components/catalog/enquiry-cart";
export const metadata: Metadata = { title: "A minha lista", robots: {index:false,follow:false} };
export default function CartPage() {return <div className="bg-[#faf9f6] text-[#102e42]"><div className="shell min-h-[60vh] py-16"><p className="text-xs uppercase tracking-[.2em] text-[#4f7c91]">ZERO GRAUS / WhatsApp</p><h1 className="mt-5 font-serif text-5xl sm:text-7xl">A minha lista.</h1><EnquiryCart /></div></div>}
