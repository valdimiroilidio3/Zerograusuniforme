"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { slugPreview } from "@/lib/admin-utils";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

interface Draft {
  id?: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
}

const emptyDraft: Draft = { name: "", slug: "", description: "", sortOrder: "0", isActive: true };

export function CategoryManager({
  categories,
  csrf,
  onChanged,
}: {
  categories: AdminCategory[];
  csrf: () => Promise<string | null>;
  onChanged: (message: string, tone: "ok" | "error") => void;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setSaving(true);
    setErrors({});
    const token = await csrf();
    if (!token) {
      onChanged("Sessão inválida.", "error");
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(
        draft.id ? `/api/admin/categories/${draft.id}` : "/api/admin/categories",
        {
          method: draft.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json", "x-zg-csrf": token },
          body: JSON.stringify({
            name: draft.name,
            slug: draft.slug,
            description: draft.description,
            imageUrl: "",
            sortOrder: Number(draft.sortOrder) || 0,
            isActive: draft.isActive,
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; fieldErrors?: Record<string, string> }
        | null;
      if (!response.ok) {
        if (payload?.fieldErrors) setErrors(payload.fieldErrors);
        onChanged(payload?.error ?? "Não foi possível guardar a categoria.", "error");
        return;
      }
      onChanged(draft.id ? "Categoria atualizada." : "Categoria criada.", "ok");
      setDraft(null);
    } catch {
      onChanged("Falha de rede.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: AdminCategory) {
    const token = await csrf();
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
        headers: { "x-zg-csrf": token },
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        onChanged(payload?.error ?? "Não foi possível eliminar.", "error");
        return;
      }
      onChanged(`“${category.name}” eliminada.`, "ok");
    } catch {
      onChanged("Falha de rede ao eliminar.", "error");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="overflow-hidden rounded-sm border border-white/10">
        <table className="w-full border-collapse text-left text-[0.8125rem]">
          <caption className="sr-only">Categorias do catálogo</caption>
          <thead>
            <tr className="border-b border-white/10 bg-[#0d0d10]">
              {["Categoria", "Artigos", "Estado", ""].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="technical px-3 py-2.5 text-[0.5625rem] font-normal uppercase tracking-[0.12em] text-[#63636b]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-white/[0.06] last:border-0">
                <td className="px-3 py-3">
                  <p className="text-[#efece5]">{category.name}</p>
                  <p className="technical text-[0.5625rem] uppercase tracking-[0.1em] text-[#63636b]">
                    /{category.slug}
                  </p>
                </td>
                <td className="technical px-3 py-3 text-[#a9a9b0]">{category.productCount}</td>
                <td className="px-3 py-3">
                  <span
                    className={clsx(
                      "technical rounded-xs border px-2 py-0.5 text-[0.5625rem] uppercase tracking-[0.1em]",
                      category.isActive
                        ? "border-[#9fe870]/35 text-[#9fe870]"
                        : "border-white/20 text-[#8b8b93]",
                    )}
                  >
                    {category.isActive ? "activa" : "inactiva"}
                  </span>
                </td>
                <td className="px-3 py-3 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          id: category.id,
                          name: category.name,
                          slug: category.slug,
                          description: category.description,
                          sortOrder: String(category.sortOrder),
                          isActive: category.isActive,
                        })
                      }
                      className="technical rounded-xs border border-white/15 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#a9a9b0] hover:border-white/40 hover:text-[#efece5]"
                    >
                      editar
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(category)}
                      disabled={category.productCount > 0}
                      title={
                        category.productCount > 0
                          ? "Mova os artigos antes de eliminar"
                          : "Eliminar categoria"
                      }
                      className="technical rounded-xs border border-[#ff6b45]/25 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.1em] text-[#ff6b45]/80 hover:border-[#ff6b45]/60 hover:text-[#ff6b45] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-10 text-center text-[#8b8b93]">
                  Ainda não existem categorias.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[0.9375rem] text-[#efece5]">
            {draft?.id ? "Editar categoria" : "Nova categoria"}
          </h2>
          {draft && (
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="technical text-[0.5625rem] uppercase tracking-[0.12em] text-[#8b8b93] hover:text-[#efece5]"
            >
              limpar
            </button>
          )}
        </div>

        {!draft ? (
          <div className="mt-4">
            <p className="text-[0.8125rem] leading-relaxed text-[#8b8b93]">
              As categorias estruturam o catálogo e os filtros da loja. Uma categoria com artigos não
              pode ser eliminada — desactive-a.
            </p>
            <button
              type="button"
              onClick={() => setDraft({ ...emptyDraft })}
              className="mt-4 rounded-xs bg-[#efece5] px-4 py-2.5 text-[0.8125rem] font-medium text-[#060607] hover:bg-white"
            >
              + Nova categoria
            </button>
          </div>
        ) : (
          <form onSubmit={save} className="mt-4 space-y-3" noValidate>
            <div>
              <label htmlFor="c-name" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Nome
              </label>
              <input
                id="c-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                required
                className="h-10 w-full px-3 text-[0.8125rem]"
              />
              {errors.name && <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="c-slug" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Slug
              </label>
              <input
                id="c-slug"
                value={draft.slug}
                onChange={(event) => setDraft({ ...draft, slug: event.target.value.toLowerCase() })}
                placeholder="automático"
                className="h-10 w-full px-3 text-[0.8125rem]"
              />
              <p className="technical mt-1 text-[0.6875rem] text-[#63636b]">
                {slugPreview(draft.slug || draft.name).replace("/produto", "/catalogo?categoria")}
              </p>
              {errors.slug && <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">{errors.slug}</p>}
            </div>

            <div>
              <label htmlFor="c-desc" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Descrição
              </label>
              <textarea
                id="c-desc"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={3}
                maxLength={400}
                className="w-full px-3 py-2 text-[0.8125rem]"
              />
            </div>

            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor="c-sort" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                  Ordem
                </label>
                <input
                  id="c-sort"
                  value={draft.sortOrder}
                  onChange={(event) =>
                    setDraft({ ...draft, sortOrder: event.target.value.replace(/\D/g, "") })
                  }
                  inputMode="numeric"
                  className="technical h-10 w-full px-3 text-[0.8125rem]"
                />
              </div>
              <label className="flex h-10 items-center gap-2 text-[0.75rem] text-[#a9a9b0]">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })}
                  className="accent-[#efece5]"
                />
                activa
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-sm bg-[#efece5] py-2.5 text-[0.8125rem] font-medium text-[#060607] hover:bg-white disabled:opacity-50"
            >
              {saving ? "A guardar…" : draft.id ? "Guardar" : "Criar categoria"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
