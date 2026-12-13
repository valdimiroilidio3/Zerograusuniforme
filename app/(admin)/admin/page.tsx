import Link from "next/link";
import { adminUserCount } from "@/lib/auth";
import { catalogStats, listCategories } from "@/lib/repo/catalog";
import { getSettings } from "@/lib/repo/settings";
import { AdminLogin } from "@/components/admin/login-form";
import { AdminDashboard } from "@/components/admin/dashboard";
import { Wordmark } from "@/components/ui/marks";
import { currentSession } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/**
 * Single admin entry point.
 *
 * Renders the login form when there is no valid session, and the dashboard when
 * there is. The session cookie is HttpOnly, so the server is the only place
 * that can tell the two apart — the client never decides whether it is
 * authorised.
 */
export default async function AdminPage() {
  const session = await currentSession();

  if (!session) {
    const configured = adminUserCount() > 0;
    return (
      <div className="grid min-h-dvh place-items-center px-5 py-16">
        <div className="w-full max-w-[420px]">
          <div className="flex items-center justify-between">
            <Wordmark className="text-xl" />
            <span className="technical text-[0.5625rem] uppercase tracking-[0.18em] text-[#8b8b93]">
              admin
            </span>
          </div>

          <div className="mt-10 rounded-sm border border-white/10 bg-[#0d0d10] p-6">
            <h1 className="text-lg tracking-[-0.02em] text-[#efece5]">Iniciar sessão</h1>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-[#8b8b93]">
              Acesso restrito à gestão do catálogo.
            </p>

            {!configured && (
              <p className="mt-4 border border-[#f2c14e]/30 bg-[#f2c14e]/[0.07] px-3 py-2.5 text-xs leading-relaxed text-[#f2c14e]">
                Nenhum administrador está configurado. Execute{" "}
                <code className="technical">npm run db:seed</code> ou defina ADMIN_EMAIL /
                ADMIN_PASSWORD no ambiente.
              </p>
            )}

            <div className="mt-6">
              <AdminLogin disabled={!configured} />
            </div>
          </div>

          <p className="mt-6 text-center text-[0.6875rem] leading-relaxed text-[#63636b]">
            Sessões expiram ao fim de 8 horas. Tentativas falhadas ficam limitadas por 15 minutos.
          </p>
          <Link
            href="/"
            className="technical mt-4 block text-center text-[0.5625rem] uppercase tracking-[0.16em] text-[#63636b] hover:text-[#efece5]"
          >
            ← voltar à loja
          </Link>
        </div>
      </div>
    );
  }

  const stats = catalogStats();
  const categories = listCategories({ includeInactive: true });
  const settings = getSettings();

  return (
    <AdminDashboard
      user={{ displayName: session.displayName, role: session.role, expiresAt: session.expiresAt }}
      stats={stats}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        imageUrl: c.imageUrl,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        productCount: c.productCount ?? 0,
      }))}
      initialSettings={{
        storeWhatsapp: settings.storeWhatsapp,
        storeEmail: settings.storeEmail,
        orderIntro: settings.orderIntro,
        shippingFlatCents: settings.shippingFlatCents,
        freeShippingThresholdCents: settings.freeShippingThresholdCents,
        whatsappEffective: settings.whatsappEffective,
      }}
    />
  );
}
