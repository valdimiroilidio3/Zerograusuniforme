"use client";

import { useCallback, useMemo, useState } from "react";
import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/ui/marks";
import type { ProductStatus } from "@/lib/types";
import { ProductEditor } from "./product-editor";
import { CategoryManager, type AdminCategory } from "./category-manager";
import { SettingsPanel } from "./settings-panel";
import { ProductTable, type AdminRow } from "./product-table";

export interface DashboardStats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  demo: number;
  categories: number;
  withImages: number;
  lastUpdated: string | null;
}

export interface AdminUserInfo {
  displayName: string;
  role: string;
  expiresAt: string;
}

export interface SettingsShape {
  storeWhatsapp: string;
  storeEmail: string;
  orderIntro: string;
  shippingFlatCents: number;
  freeShippingThresholdCents: number;
  whatsappEffective: string | null;
}

type Tab = "produtos" | "categorias" | "configuracoes";

export function AdminDashboard({
  user,
  stats,
  categories,
  initialSettings,
}: {
  user: AdminUserInfo;
  stats: DashboardStats;
  categories: AdminCategory[];
  initialSettings: SettingsShape;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("produtos");
  const [editing, setEditing] = useState<AdminRow | "new" | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [rows, setRows] = useState<AdminRow[] | null>(null);
  const [loadingRows, setLoadingRows] = useState(false);

  const csrf = useCsrf();

  const loadRows = useCallback(async () => {
    setLoadingRows(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (categoryFilter !== "all") params.set("categoryId", categoryFilter);
      const response = await fetch(`/api/admin/products?${params.toString()}`, {
        headers: { "cache-control": "no-store" },
      });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const body = (await response.json()) as { items: AdminRow[] };
      setRows(body.items);
    } catch {
      setNotice({ tone: "error", text: "Não foi possível carregar os artigos." });
    } finally {
      setLoadingRows(false);
    }
  }, [query, statusFilter, categoryFilter, router]);

  // Load once on mount and whenever filters change (explicit action, not polling).
  useMemo(() => {
    void loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const flash = (tone: "ok" | "error", text: string) => {
    setNotice({ tone, text });
    window.setTimeout(() => setNotice(null), 6000);
  };

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const kpis = [
    { label: "Artigos", value: String(stats.total), hint: `${stats.published} publicados` },
    { label: "Rascunhos", value: String(stats.draft), hint: "não visíveis na loja" },
    { label: "Categorias", value: String(stats.categories), hint: "estrutura do catálogo" },
    { label: "Sem imagem", value: String(stats.total - stats.withImages), hint: "precisam de fotografia" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1500px] flex-col lg:flex-row">
      {/* ------------------------------ sidebar ---------------------------- */}
      <aside className="flex shrink-0 flex-col border-b border-white/10 lg:w-[264px] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <div>
            <Wordmark className="text-lg text-[#efece5]" />
            <p className="technical mt-1 text-[0.5rem] uppercase tracking-[0.2em] text-[#63636b]">
              painel de gestão
            </p>
          </div>
        </div>

        <nav aria-label="Secções de administração" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {(
            [
              ["produtos", "Catálogo"],
              ["categorias", "Categorias"],
              ["configuracoes", "Configurações"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setEditing(null);
              }}
              aria-current={tab === key ? "page" : undefined}
              className={clsx(
                "shrink-0 rounded-sm px-3.5 py-2.5 text-left text-[0.8125rem] transition-colors lg:w-full",
                tab === key
                  ? "bg-[#efece5] text-[#060607]"
                  : "text-[#a9a9b0] hover:bg-white/[0.05] hover:text-[#efece5]",
              )}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-white/10 px-5 py-5 lg:block">
          <p className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-[#63636b]">
            sessão
          </p>
          <p className="mt-1.5 truncate text-[0.8125rem] text-[#efece5]">{user.displayName}</p>
          <p className="technical mt-0.5 text-[0.5625rem] uppercase tracking-[0.1em] text-[#63636b]">
            {user.role} · expira{" "}
            {new Date(user.expiresAt).toLocaleTimeString("pt-PT", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              href="/"
              className="technical flex-1 rounded-xs border border-white/15 py-2 text-center text-[0.5625rem] uppercase tracking-[0.12em] text-[#a9a9b0] transition-colors hover:border-white/35 hover:text-[#efece5]"
            >
              ver loja
            </Link>
            <button
              type="button"
              onClick={logout}
              className="technical flex-1 rounded-xs border border-white/15 py-2 text-center text-[0.5625rem] uppercase tracking-[0.12em] text-[#a9a9b0] transition-colors hover:border-[#ff6b45]/50 hover:text-[#ff6b45]"
            >
              sair
            </button>
          </div>
        </div>
      </aside>

      {/* ------------------------------- content --------------------------- */}
      <div className="min-w-0 flex-1 px-5 py-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl tracking-[-0.02em] text-[#efece5]">
              {tab === "produtos" ? "Catálogo" : tab === "categorias" ? "Categorias" : "Configurações"}
            </h1>
            <p className="mt-1 text-[0.8125rem] text-[#8b8b93]">
              Alterações são gravadas na base de dados e ficam visíveis na loja imediatamente.
            </p>
          </div>
          {tab === "produtos" && !editing && (
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="rounded-sm bg-[#efece5] px-4 py-2.5 text-[0.8125rem] font-medium text-[#060607] transition-colors hover:bg-white"
            >
              + Novo artigo
            </button>
          )}
        </header>

        {notice && (
          <p
            role="status"
            className={clsx(
              "mt-5 border px-4 py-2.5 text-[0.8125rem]",
              notice.tone === "ok"
                ? "border-[#9fe870]/30 bg-[#9fe870]/[0.07] text-[#9fe870]"
                : "border-[#ff6b45]/30 bg-[#ff6b45]/[0.07] text-[#ff6b45]",
            )}
          >
            {notice.text}
          </p>
        )}

        {stats.demo > 0 && (
          <p className="mt-5 border border-[#f2c14e]/25 bg-[#f2c14e]/[0.05] px-4 py-2.5 text-xs leading-relaxed text-[#f2c14e]">
            {stats.demo} artigo(s) marcados como demonstração. A loja mostra um aviso permanente e
            estes artigos não são indexados. Use{" "}
            <code className="technical">npm run db:go-live</code> depois de carregar o catálogo real.
          </p>
        )}

        {tab === "produtos" && (
          <>
            {editing ? (
              <ProductEditor
                key={editing === "new" ? "new" : editing.id}
                product={editing === "new" ? null : editing}
                categories={categories}
                csrf={csrf}
                onDone={(message, tone) => {
                  flash(tone, message);
                  if (tone === "ok") setEditing(null);
                  void loadRows();
                  router.refresh();
                }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <>
                <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm bg-white/10 lg:grid-cols-4">
                  {kpis.map((kpi) => (
                    <div key={kpi.label} className="bg-[#0b0b0d] px-4 py-4">
                      <dt className="technical text-[0.5625rem] uppercase tracking-[0.14em] text-[#63636b]">
                        {kpi.label}
                      </dt>
                      <dd className="technical mt-1.5 text-xl text-[#efece5]">{kpi.value}</dd>
                      <p className="mt-0.5 text-[0.6875rem] text-[#63636b]">{kpi.hint}</p>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void loadRows();
                    }}
                    className="relative flex-1"
                  >
                    <label htmlFor="admin-search" className="sr-only">
                      Pesquisar artigo
                    </label>
                    <input
                      id="admin-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Pesquisar por nome ou referência"
                      className="h-10 w-full px-3 text-[0.8125rem]"
                    />
                  </form>

                  <label htmlFor="admin-status" className="sr-only">
                    Estado
                  </label>
                  <select
                    id="admin-status"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as "all" | ProductStatus)}
                    className="h-10 px-3 text-[0.8125rem]"
                  >
                    <option value="all">Todos os estados</option>
                    <option value="published">Publicados</option>
                    <option value="draft">Rascunhos</option>
                    <option value="archived">Arquivados</option>
                  </select>

                  <label htmlFor="admin-category" className="sr-only">
                    Categoria
                  </label>
                  <select
                    id="admin-category"
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="h-10 px-3 text-[0.8125rem]"
                  >
                    <option value="all">Todas as categorias</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => void loadRows()}
                    className="technical h-10 rounded-xs border border-white/15 px-3 text-[0.5625rem] uppercase tracking-[0.12em] text-[#a9a9b0] hover:border-white/35 hover:text-[#efece5]"
                  >
                    atualizar
                  </button>
                </div>

                <ProductTable
                  rows={rows}
                  loading={loadingRows}
                  csrf={csrf}
                  filtered={Boolean(query.trim()) || statusFilter !== "all" || Boolean(categoryFilter)}
                  onCreate={() => setEditing("new")}
                  onEdit={(row) => setEditing(row)}
                  onRefresh={(tone, message) => {
                    flash(tone, message);
                    void loadRows();
                    router.refresh();
                  }}
                />
              </>
            )}
          </>
        )}

        {tab === "categorias" && (
          <CategoryManager
            categories={categories}
            csrf={csrf}
            onChanged={(message, tone) => {
              flash(tone, message);
              router.refresh();
            }}
          />
        )}

        {tab === "configuracoes" && (
          <SettingsPanel
            initial={initialSettings}
            csrf={csrf}
            onSaved={(message, tone) => {
              flash(tone, message);
              router.refresh();
            }}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Reads the CSRF token from its cookie.
 *
 * The token is issued at login in a JS-readable cookie and verified server-side
 * against the session row. A cross-site attacker can trigger a request but
 * cannot read this cookie, so cannot produce a valid header.
 */
export function useCsrf(): () => Promise<string | null> {
  return useCallback(async () => {
    const match = document.cookie.match(/(?:^|;\s*)zg_admin_csrf=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }, []);
}
