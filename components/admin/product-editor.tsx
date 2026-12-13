"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { centsToMeticais, formatMZN, parsePriceToCents } from "@/lib/money";
import { UPLOAD_POLICY, PRODUCT_STATUSES } from "@/lib/constants";
import type { ProductStatus } from "@/lib/types";
import { slugPreview } from "@/lib/admin-utils";
import type { AdminCategory } from "./category-manager";
import type { AdminRow } from "./product-table";

interface VariantDraft {
  id?: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  priceOverride: string;
  stockQuantity: string;
  isAvailable: boolean;
  dirty?: boolean;
}

interface ImageDraft {
  imageUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
  blurData: string | null;
}

interface AdminFullProduct {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description: string;
  categoryId: string | null;
  basePrice: number;
  status: ProductStatus;
  sortOrder: number;
  isDemo: boolean;
  images: { imageUrl: string; altText: string; width: number | null; height: number | null; blurData: string | null }[];
  variants: {
    id: string;
    sku: string;
    size: string | null;
    color: string | null;
    colorHex: string | null;
    priceOverride: number | null;
    stockQuantity: number | null;
    isAvailable: boolean;
  }[];
}

interface FormState {
  name: string;
  sku: string;
  slug: string;
  description: string;
  categoryId: string;
  price: string;
  status: ProductStatus;
  sortOrder: string;
  isDemo: boolean;
  images: ImageDraft[];
  variants: VariantDraft[];
}

function toForm(product: AdminRow | null): FormState {
  if (!product) {
    return {
      name: "",
      sku: "",
      slug: "",
      description: "",
      categoryId: "",
      price: "",
      status: "draft",
      sortOrder: "0",
      isDemo: true,
      images: [],
      variants: [],
    };
  }
  // Summary row → provisional form state. The full record is hydrated in the
  // effect below, which fills images, variants and description.
  return {
    name: product.name,
    sku: product.sku,
    slug: product.slug,
    description: "",
    categoryId: "",
    price: String(centsToMeticais(product.basePrice)),
    status: product.status,
    sortOrder: "0",
    isDemo: product.isDemo,
    images: product.primaryImage
      ? [{ imageUrl: product.primaryImage, altText: product.name, width: null, height: null, blurData: null }]
      : [],
    variants: [],
  };
}

/**
 * Create / edit form.
 *
 * Validation model: the client validates for fast feedback, but the server is
 * authoritative (zod + DB constraints). Field errors returned by the API are
 * merged into local state so the operator sees the server's own message.
 */
export function ProductEditor({
  product,
  categories,
  csrf,
  onDone,
  onCancel,
}: {
  product: AdminRow | null;
  categories: AdminCategory[];
  csrf: () => Promise<string | null>;
  onDone: (message: string, tone: "ok" | "error") => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => toForm(product));
  const [loadingDetail, setLoadingDetail] = useState(Boolean(product));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // The table row is a summary; hydrate the full record (images, variants,
  // description) from the API so editing never silently drops data.
  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    fetch(`/api/admin/products/${product.id}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((payload: { product: AdminFullProduct }) => {
        if (cancelled) return;
        setForm({
          name: payload.product.name,
          sku: payload.product.sku,
          slug: payload.product.slug,
          description: payload.product.description,
          categoryId: payload.product.categoryId ?? "",
          price: String(centsToMeticais(payload.product.basePrice)),
          status: payload.product.status,
          sortOrder: String(payload.product.sortOrder),
          isDemo: payload.product.isDemo,
          images: payload.product.images.map((image) => ({
            imageUrl: image.imageUrl,
            altText: image.altText,
            width: image.width,
            height: image.height,
            blurData: image.blurData,
          })),
          variants: payload.product.variants.map((variant) => ({
            id: variant.id,
            sku: variant.sku,
            size: variant.size ?? "",
            color: variant.color ?? "",
            colorHex: variant.colorHex ?? "#1b1b1e",
            priceOverride:
              variant.priceOverride !== null ? String(centsToMeticais(variant.priceOverride)) : "",
            stockQuantity: variant.stockQuantity !== null ? String(variant.stockQuantity) : "",
            isAvailable: variant.isAvailable,
          })),
        });
      })
      .catch(() => onDone("Não foi possível carregar o artigo completo.", "error"))
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  const priceCents = parsePriceToCents(form.price);

  async function uploadFile(file: File) {
    setUploading(true);
    const token = await csrf();
    if (!token) {
      onDone("Sessão inválida. Recarregue e inicie sessão.", "error");
      setUploading(false);
      return;
    }
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-zg-csrf": token },
        body,
      });
      const payload = (await response.json()) as {
        imageUrl?: string;
        width?: number;
        height?: number;
        blurData?: string;
        error?: string;
      };
      if (!response.ok || !payload.imageUrl) {
        onDone(payload.error ?? "Falha no upload da imagem.", "error");
        return;
      }
      setForm((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          {
            imageUrl: payload.imageUrl!,
            altText: prev.name || "Imagem do artigo",
            width: payload.width ?? null,
            height: payload.height ?? null,
            blurData: payload.blurData ?? null,
          },
        ],
      }));
    } catch {
      onDone("Falha de rede durante o upload.", "error");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function addVariant() {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          sku: "",
          size: "",
          color: "",
          colorHex: "#1b1b1e",
          priceOverride: "",
          stockQuantity: "",
          isAvailable: true,
          dirty: true,
        },
      ],
    }));
  }

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((variant, i) =>
        i === index ? { ...variant, ...patch, dirty: true } : variant,
      ),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});

    if (!priceCents && priceCents !== 0) {
      setFieldErrors({ basePrice: "Indique um preço válido em meticais." });
      setSaving(false);
      return;
    }

    const token = await csrf();
    if (!token) {
      onDone("Sessão inválida. Recarregue a página.", "error");
      setSaving(false);
      return;
    }

    const body = {
      name: form.name,
      sku: form.sku,
      slug: form.slug,
      description: form.description,
      categoryId: form.categoryId || null,
      basePrice: priceCents,
      status: form.status,
      sortOrder: Number(form.sortOrder) || 0,
      isDemo: form.isDemo,
      images: form.images,
      variants: form.variants.map((variant, index) => ({
        id: variant.id,
        sku: variant.sku || `${form.sku}-${String(index + 1).padStart(3, "0")}`,
        size: variant.size || null,
        color: variant.color || null,
        colorHex: variant.colorHex || null,
        priceOverride: variant.priceOverride ? parsePriceToCents(variant.priceOverride) : null,
        stockQuantity: variant.stockQuantity === "" ? null : Number(variant.stockQuantity),
        isAvailable: variant.isAvailable,
      })),
    };

    try {
      const response = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PUT" : "POST",
          headers: { "Content-Type": "application/json", "x-zg-csrf": token },
          body: JSON.stringify(body),
        },
      );

      const payload = (await response.json().catch(() => null)) as
        | { error?: string; fieldErrors?: Record<string, string> }
        | null;

      if (!response.ok) {
        if (payload?.fieldErrors) setFieldErrors(payload.fieldErrors);
        onDone(payload?.error ?? "Não foi possível guardar.", "error");
        return;
      }
      onDone(product ? "Alterações guardadas." : "Artigo criado.", "ok");
    } catch {
      onDone("Falha de rede ao guardar.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6" noValidate>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg text-[#efece5]">
          {product ? `Editar · ${product.sku}` : "Novo artigo"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="technical text-[0.5625rem] uppercase tracking-[0.12em] text-[#8b8b93] hover:text-[#efece5]"
        >
          cancelar
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* -------------------------- primary fields ---------------------- */}
        <div className="space-y-4 rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nome"
              id="p-name"
              value={form.name}
              onChange={(value) => set("name", value)}
              error={fieldErrors.name}
              required
            />
            <TextField
              label="Referência (SKU)"
              id="p-sku"
              value={form.sku}
              onChange={(value) => set("sku", value.toUpperCase())}
              error={fieldErrors.sku}
              hint="Ex.: ZG-CML-01"
              required
            />
          </div>

          <TextField
            label="Slug (URL)"
            id="p-slug"
            value={form.slug}
            onChange={(value) => set("slug", value.toLowerCase())}
            error={fieldErrors.slug}
            hint={slugPreview(form.slug || form.name)}
            placeholder="gerado automaticamente"
          />

          <div>
            <label htmlFor="p-description" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Descrição
            </label>
            <textarea
              id="p-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              maxLength={4000}
              rows={5}
              className="w-full px-3 py-2.5 text-[0.8125rem]"
              placeholder="Tecido, corte, bolsos, contexto de uso…"
            />
            {fieldErrors.description && (
              <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-category" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Categoria
              </label>
              <select
                id="p-category"
                value={form.categoryId}
                onChange={(event) => set("categoryId", event.target.value)}
                className="h-10 w-full px-3 text-[0.8125rem]"
              >
                <option value="">Sem categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">
                  {fieldErrors.categoryId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="p-price" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Preço base (MZN)
              </label>
              <input
                id="p-price"
                value={form.price}
                onChange={(event) => set("price", event.target.value)}
                inputMode="decimal"
                placeholder="2450,00"
                required
                aria-invalid={Boolean(fieldErrors.basePrice)}
                className="technical h-10 w-full px-3 text-[0.8125rem]"
              />
              {fieldErrors.basePrice ? (
                <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">
                  {fieldErrors.basePrice}
                </p>
              ) : (
                <p className="technical mt-1 text-[0.6875rem] text-[#63636b]">
                  {priceCents !== null ? `→ ${formatMZN(priceCents)}` : "valor inválido"}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------------------------- side panel ------------------------ */}
        <div className="space-y-4">
          <div className="rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
            <p className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">Publicação</p>

            <fieldset className="mt-3 space-y-2">
              <legend className="sr-only">Estado</legend>
              {PRODUCT_STATUSES.map((status) => (
                <label key={status} className="flex cursor-pointer items-center gap-2.5 text-[0.8125rem] text-[#a9a9b0]">
                  <input
                    type="radio"
                    name="status"
                    value={status}
                    checked={form.status === status}
                    onChange={() => set("status", status)}
                    className="accent-[#efece5]"
                  />
                  {status === "published" ? "Publicado" : status === "draft" ? "Rascunho" : "Arquivado"}
                </label>
              ))}
            </fieldset>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[0.75rem] leading-snug text-[#a9a9b0]">
              <input
                type="checkbox"
                checked={form.isDemo}
                onChange={(event) => set("isDemo", event.target.checked)}
                className="mt-0.5 accent-[#efece5]"
              />
              <span>
                Artigo de demonstração
                <span className="mt-0.5 block text-[0.6875rem] text-[#63636b]">
                  Excluído do sitemap, com aviso na loja.
                </span>
              </span>
            </label>

            <div className="mt-4">
              <label htmlFor="p-sort" className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Ordem na loja
              </label>
              <input
                id="p-sort"
                value={form.sortOrder}
                onChange={(event) => set("sortOrder", event.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                className="technical h-9 w-full px-3 text-[0.8125rem]"
              />
            </div>
          </div>

          {/* ------------------------------ images ------------------------ */}
          <div className="rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
                Imagens ({form.images.length}/{UPLOAD_POLICY.maxPerProduct})
              </p>
            </div>

            {form.images.length > 0 && (
              <ul className="mt-3 grid grid-cols-3 gap-2">
                {form.images.map((image, index) => (
                  <li key={image.imageUrl} className="group relative aspect-[4/5] overflow-hidden rounded-xs bg-[#17171b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.imageUrl} alt={image.altText} className="h-full w-full object-cover" />
                    {index === 0 && (
                      <span className="technical absolute left-1 top-1 rounded-xs bg-black/70 px-1 py-0.5 text-[0.5rem] uppercase text-[#efece5]">
                        capa
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, i) => i !== index),
                        }))
                      }
                      className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-xs bg-black/70 text-[0.75rem] text-[#efece5] opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
                      aria-label={`Remover imagem ${index + 1}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <input
              ref={fileInput}
              type="file"
              accept={UPLOAD_POLICY.allowedMime.join(",")}
              className="sr-only"
              id="p-image"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadFile(file);
              }}
            />
            <label
              htmlFor="p-image"
              className={clsx(
                "mt-3 flex cursor-pointer items-center justify-center rounded-xs border border-dashed border-white/20 py-4 text-center text-[0.75rem] text-[#8b8b93] transition-colors hover:border-white/40 hover:text-[#efece5]",
                (uploading || form.images.length >= UPLOAD_POLICY.maxPerProduct) && "pointer-events-none opacity-50",
              )}
            >
              {uploading ? "A processar imagem…" : "Carregar imagem"}
            </label>
            <p className="mt-2 text-[0.6875rem] leading-snug text-[#63636b]">
              {UPLOAD_POLICY.typesLabel} · máx. {UPLOAD_POLICY.maxBytes / 1024 / 1024} MB. Convertidas
              para WebP e limpas de metadados no servidor.
            </p>
            {fieldErrors.images && (
              <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">
                {fieldErrors.images}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ----------------------------- variants -------------------------- */}
      <div className="mt-4 rounded-sm border border-white/10 bg-[#0b0b0d] p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
              Variantes ({form.variants.length})
            </p>
            <p className="mt-1 text-[0.6875rem] text-[#63636b]">
              Sem variantes = artigo de tamanho/cor única. Stock vazio = não controlado.
            </p>
          </div>
          <button
            type="button"
            onClick={addVariant}
            className="technical rounded-xs border border-white/15 px-2.5 py-1.5 text-[0.5625rem] uppercase tracking-[0.1em] text-[#a9a9b0] hover:border-white/40 hover:text-[#efece5]"
          >
            + variante
          </button>
        </div>

        {form.variants.length > 0 && (
          <div className="mt-3 space-y-2">
            {form.variants.map((variant, index) => (
              <div key={index} className="grid grid-cols-2 gap-2 rounded-xs border border-white/[0.07] p-2.5 sm:grid-cols-7">
                <input
                  aria-label={`SKU variante ${index + 1}`}
                  value={variant.sku}
                  onChange={(event) => updateVariant(index, { sku: event.target.value })}
                  placeholder="SKU"
                  className="technical h-8 px-2 text-[0.75rem]"
                />
                <input
                  aria-label={`Tamanho variante ${index + 1}`}
                  value={variant.size}
                  onChange={(event) => updateVariant(index, { size: event.target.value })}
                  placeholder="Tam."
                  className="h-8 px-2 text-[0.75rem]"
                />
                <input
                  aria-label={`Cor variante ${index + 1}`}
                  value={variant.color}
                  onChange={(event) => updateVariant(index, { color: event.target.value })}
                  placeholder="Cor"
                  className="h-8 px-2 text-[0.75rem]"
                />
                <input
                  aria-label={`Cor hex variante ${index + 1}`}
                  type="color"
                  value={variant.colorHex}
                  onChange={(event) => updateVariant(index, { colorHex: event.target.value })}
                  className="h-8 w-full px-1 py-1"
                />
                <input
                  aria-label={`Preço específico variante ${index + 1}`}
                  value={variant.priceOverride}
                  onChange={(event) => updateVariant(index, { priceOverride: event.target.value })}
                  placeholder="Preço"
                  className="technical h-8 px-2 text-[0.75rem]"
                />
                <input
                  aria-label={`Stock variante ${index + 1}`}
                  value={variant.stockQuantity}
                  onChange={(event) =>
                    updateVariant(index, { stockQuantity: event.target.value.replace(/\D/g, "") })
                  }
                  placeholder="Stock"
                  inputMode="numeric"
                  className="technical h-8 px-2 text-[0.75rem]"
                />
                <div className="flex items-center justify-between gap-1">
                  <label className="flex items-center gap-1 text-[0.625rem] text-[#8b8b93]">
                    <input
                      type="checkbox"
                      checked={variant.isAvailable}
                      onChange={(event) => updateVariant(index, { isAvailable: event.target.checked })}
                      className="accent-[#efece5]"
                    />
                    activo
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.filter((_, i) => i !== index),
                      }))
                    }
                    aria-label={`Remover variante ${index + 1}`}
                    className="text-[#ff6b45]/70 hover:text-[#ff6b45]"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {fieldErrors.variants && (
          <p role="alert" className="mt-2 text-[0.6875rem] text-[#ff6b45]">
            {fieldErrors.variants}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xs border border-white/15 px-4 py-2.5 text-[0.8125rem] text-[#a9a9b0] hover:border-white/35 hover:text-[#efece5]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving || uploading || loadingDetail}
          className="rounded-sm bg-[#efece5] px-5 py-2.5 text-[0.8125rem] font-medium text-[#060607] transition-colors hover:bg-white disabled:opacity-50"
        >
          {loadingDetail
            ? "A carregar…"
            : saving
              ? "A guardar…"
              : product
                ? "Guardar alterações"
                : "Criar artigo"}
        </button>
      </div>
    </form>
  );
}

function TextField({
  label,
  id,
  value,
  onChange,
  error,
  hint,
  required,
  placeholder,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.6875rem] uppercase tracking-[0.12em] text-[#8b8b93]">
        {label}
        {required && <span className="ml-1 text-[#a9d8ff]">*</span>}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className="h-10 w-full px-3 text-[0.8125rem]"
      />
      {error ? (
        <p role="alert" className="mt-1 text-[0.6875rem] text-[#ff6b45]">
          {error}
        </p>
      ) : hint ? (
        <p className="technical mt-1 text-[0.6875rem] text-[#63636b]">{hint}</p>
      ) : null}
    </div>
  );
}
