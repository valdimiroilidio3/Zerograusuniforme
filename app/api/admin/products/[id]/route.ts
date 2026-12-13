import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { productInputSchema, zodFieldErrors } from "@/lib/validation";
import {
  deleteProduct,
  duplicateProduct,
  findProductForEdit,
  RepoError,
  setProductStatus,
  updateProduct,
} from "@/lib/repo/products";
import { audit } from "@/lib/auth";
import { formatMZNDetailed } from "@/lib/money";
import { PRODUCT_STATUSES } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const { id } = await params;
  const product = findProductForEdit(id);
  if (!product) return NextResponse.json({ error: "Artigo não encontrado." }, { status: 404 });
  return NextResponse.json({ product }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request, { params }: Params) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

  const { id } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Verifique os campos assinalados.", fieldErrors: zodFieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  try {
    const product = updateProduct(id, parsed.data);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "update",
      entity: "product",
      entityId: product.id,
      detail: `${product.name} (${product.sku}) — ${formatMZNDetailed(product.basePrice)} — ${product.status}`,
    });
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof RepoError) {
      return NextResponse.json(
        { error: error.message, fieldErrors: error.field ? { [error.field]: error.message } : {} },
        { status: 409 },
      );
    }
    if (error instanceof Error && /UNIQUE constraint/.test(error.message)) {
      return NextResponse.json({ error: "Referência ou slug já existente." }, { status: 409 });
    }
    return NextResponse.json({ error: "Não foi possível guardar as alterações." }, { status: 500 });
  }
}

/** PATCH supports { status } and { action: "duplicate" }. */
export async function PATCH(request: Request, { params }: Params) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

  const { id } = await params;
  let payload: { status?: string; action?: string };
  try {
    payload = (await request.json()) as { status?: string; action?: string };
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  try {
    if (payload.action === "duplicate") {
      const product = duplicateProduct(id);
      audit({
        actorId: guard.session.adminId,
        actorName: guard.session.displayName,
        action: "duplicate",
        entity: "product",
        entityId: product.id,
        detail: `Cópia de ${id}`,
      });
      return NextResponse.json({ product });
    }

    if (payload.status && PRODUCT_STATUSES.includes(payload.status as never)) {
      const existing = findProductForEdit(id);
      if (!existing) return NextResponse.json({ error: "Artigo não encontrado." }, { status: 404 });
      setProductStatus(id, payload.status as (typeof PRODUCT_STATUSES)[number]);
      audit({
        actorId: guard.session.adminId,
        actorName: guard.session.displayName,
        action: "status",
        entity: "product",
        entityId: id,
        detail: `${existing.name}: ${existing.status} → ${payload.status}`,
      });
      return NextResponse.json({ ok: true, status: payload.status });
    }

    return NextResponse.json({ error: "Operação não suportada." }, { status: 400 });
  } catch (error) {
    if (error instanceof RepoError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json({ error: "Não foi possível concluir a operação." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

  const { id } = await params;
  const existing = findProductForEdit(id);
  if (!existing) return NextResponse.json({ error: "Artigo não encontrado." }, { status: 404 });

  try {
    deleteProduct(id);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "delete",
      entity: "product",
      entityId: id,
      detail: `${existing.name} (${existing.sku})`,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof RepoError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json({ error: "Não foi possível eliminar o artigo." }, { status: 500 });
  }
}
