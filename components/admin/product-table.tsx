"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { formatMZN } from "@/lib/money";
import type { ProductStatus } from "@/lib/types";

export interface AdminRow {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categoryName: string | null;
  basePrice: number;
  primaryImage: string | null;
  status: ProductStatus;
  isDemo: boolean;
  updatedAt: string;
  variantSummary: string | null;
  inStock: boolean;
}

const STATUS_STYLE: Record<ProductStatus, string> = {
  published: "border-[#9fe870]/35 text-[#9fe870]",
  draft: "border-[#f2c14e]/35 text-[#f2c14e]",
  archived: "border-white/20 text-[#8b8b93]",
};

const STATUS_LABEL: Record<ProductStatus, string> = {
  published: "Publicado",
  draft: "Rascunho",
  archived: "Arquivado",
};

export function ProductTable({
  rows,
  loading,
  csrf,
  onEdit,
  onRefresh,
  onCreate,
  filtered,
}: {
  rows: AdminRow[] | null;
  loading: boolean;
  csrf: () => Promise<string | null>;
  onEdit: (row: AdminRow) => void;
  onRefresh: (tone: "ok" | "error", message: string) => void;
  onCreate: () => void;
  /** True when a search or status filter is narrowing an otherwise full list. */
  filtered: boolean;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminRow | null>(null);

  async function mutate(
    row: AdminRow,
    body: Record<string, unknown>,
    successText: string,
  ): Promise<boolean> {
    setBusyId(row.id);
    const token = await csrf();
    if (!token) {
      onRefresh("error", "Sessão de segurança inválida. Volte a iniciar sessão.");
      setBusyId(null);
      return false;
    }
    try {
      const response = await fetch(`/api/admin/products/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-zg-csrf": token },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        onRefresh("error", payload?.error ?? "Operação recusada pelo servidor.");
        return false;
      }
      onRefresh("ok", successText);
      return true;
    } catch {
      onRefresh("error", "Falha de rede. A alteração pode não ter sido gravada.");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function remove(row: AdminRow) {
    setBusyId(row.id);
    const token = await csrf();
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/products/${row.id}`, {
        method: "DELETE",
        headers: { "x-zg-csrf": token },
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        onRefresh("error", payload?.error ?? "Não foi possível eliminar.");
      } else {
        onRefresh("ok", `“${row.name}” eliminado.`);
      }
    } catch {
      onRefresh("error", "Falha de rede ao eliminar.");
    } finally {
      setBusyId(null);
      setConfirmDelete(null);
    }
  }

  if (!rows && loading) {
    return (
      <div className="mt-6 space-y-2" aria-busy>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeleton h-14 w-full rounded-xs" />
        ))}
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    /*
     * Two different situations, two different next actions. An empty catalogue
     * needs "create the first article"; an over-filtered one needs the filters
     * cleared. Showing the wrong one sends the store manager in circles.
     */
    return (
      <div className="mt-6 rounded-sm border border-dashed border-white/15 px-6 py-14 text-center">
        {filtered ? (
          <>
            <p className="text-[0.9375rem] text-[#efece5]">Sem artigos para estes filtros</p>
            <p className="mt-1.5 text-[0.8125rem] text-[#8b8b93]">
              Nenhum artigo corresponde à pesquisa ou ao estado selecionado.
            </p>
          </>
        ) : (
          <>
            <p className="text-[0.9375rem] text-[#efece5]">O catálogo está vazio</p>
            <p className="mx-auto mt-1.5 max-w-[46ch] text-[0.8125rem] leading-relaxed text-[#8b8b93]">
              Crie o primeiro artigo para começar. Pode guardá-lo como rascunho e publicá-lo quando
              estiver pronto — nada aparece na loja até ser publicado.
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-sm bg-[#efece5] px-4 text-[0.8125rem] font-medium text-[#060607] transition-colors hover:bg-white"
            >
              Criar primeiro artigo
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 overflow-x-auto rounded-sm border border-white/10">
        <table className="w-full min-w-[860px] border-collapse text-left text-[0.8125rem]">
          <caption className="sr-only">Lista de artigos do catálogo</caption>
          <thead>
            <tr className="border-b border-white/10 bg-[#0d0d10]">
              {["Artigo", "Referência", "Categoria", "Preço", "Estado", "Actualizado", ""].map(
                (heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="technical whitespace-nowrap px-3 py-2.5 text-[0.5625rem] font-normal uppercase tracking-[0.12em] text-[#63636b]"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={clsx(
                  "border-b border-white/[0.06] transition-colors last:border-0 hover:bg-white/[0.02]",
                  busyId === row.id && "opacity-55",
                )}
              >
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="relative h-10 w-8 shrink-0 overflow-hidden rounded-xs bg-[#17171b]">
                      {row.primaryImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={row.primaryImage}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="grid h-full place-items-center text-[0.5rem] text-[#63636b]">
                          —
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[#efece5]">{row.name}</p>
                      <p className="technical truncate text-[0.5625rem] uppercase tracking-[0.1em] text-[#63636b]">
                        {row.variantSummary ?? "sem variantes"}
                        {row.isDemo && <span className="ml-2 text-[#f2c14e]">demo</span>}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="technical whitespace-nowrap px-3 py-2.5 text-[0.75rem] text-[#a9a9b0]">
                  {row.sku}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[#a9a9b0]">
                  {row.categoryName ?? "—"}
                </td>
                <td className="technical whitespace-nowrap px-3 py-2.5 text-[#efece5]">
                  {formatMZN(row.basePrice)}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={clsx(
                      "technical inline-block whitespace-nowrap rounded-xs border px-2 py-0.5 text-[0.5625rem] uppercase tracking-[0.1em]",
                      STATUS_STYLE[row.status],
                    )}
                  >
                    {STATUS_LABEL[row.status]}
                  </span>
                </td>
                <td className="technical whitespace-nowrap px-3 py-2.5 text-[0.6875rem] text-[#63636b]">
                  {new Date(row.updatedAt).toLocaleDateString("pt-PT", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit",
                  })}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="technical rounded-xs border border-white/15 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#a9a9b0] transition-colors hover:border-white/40 hover:text-[#efece5]"
                    >
                      editar
                    </button>

                    {row.status !== "published" ? (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void mutate(row, { status: "published" }, `“${row.name}” publicado.`)}
                        className="technical rounded-xs border border-[#9fe870]/30 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#9fe870] transition-colors hover:bg-[#9fe870]/10"
                      >
                        publicar
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void mutate(row, { status: "archived" }, `“${row.name}” arquivado.`)}
                        className="technical rounded-xs border border-white/15 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#a9a9b0] transition-colors hover:border-white/40 hover:text-[#efece5]"
                      >
                        arquivar
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => setConfirmDelete(row)}
                      aria-label={`Eliminar ${row.name}`}
                      className="technical rounded-xs border border-[#ff6b45]/25 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#ff6b45]/80 transition-colors hover:border-[#ff6b45]/60 hover:text-[#ff6b45]"
                    >
                      eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-5">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md rounded-sm border border-white/15 bg-[#0d0d10] p-6"
          >
            <h2 id="confirm-title" className="text-lg text-[#efece5]">
              Eliminar artigo?
            </h2>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#8b8b93]">
              “{confirmDelete.name}” ({confirmDelete.sku}) será removido do catálogo. Artigos com
              pedidos registados são arquivados em vez de eliminados.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xs border border-white/15 px-4 py-2 text-[0.8125rem] text-[#a9a9b0] hover:border-white/35 hover:text-[#efece5]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void remove(confirmDelete)}
                className="rounded-xs bg-[#ff6b45] px-4 py-2 text-[0.8125rem] font-medium text-[#160703] hover:bg-[#ff8062]"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
