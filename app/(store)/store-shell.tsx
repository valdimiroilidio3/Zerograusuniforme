import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { listCategories } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";

export const dynamic = "force-dynamic";

/**
 * Storefront chrome (header, footer, cart drawer).
 *
 * Kept separate from the root layout so the admin route group can own its own
 * <html>/<body> without inheriting the cart provider or the storefront nav —
 * a store manager must never accidentally add items to a cart while editing.
 * Rendered per-request because the footer reflects live settings.
 */
export default async function StoreShell({ children }: { children: React.ReactNode }) {
  let categories: { name: string; slug: string }[] = [];
  let whatsapp: string | null = null;
  let storeEmail = "";

  try {
    categories = listCategories().map((c) => ({ name: c.name, slug: c.slug }));
    const settings = getSettings();
    whatsapp = settings.whatsappEffective;
    storeEmail = settings.storeEmail;
  } catch {
    // A cold or unavailable database must not take the whole storefront down.
  }

  return (
    <>
      <SiteHeader />
      <main id="conteudo">{children}</main>
      <SiteFooter whatsapp={whatsapp} storeEmail={storeEmail} categories={categories} />
      <CartDrawer />
    </>
  );
}
