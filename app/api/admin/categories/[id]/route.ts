import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { categoryInputSchema, zodFieldErrors } from "@/lib/validation";
import { deleteCategory, getCategoryById, updateCategory } from "@/lib/repo/catalog";
import { audit } from "@/lib/auth";
import { one } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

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

  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Verifique os campos assinalados.", fieldErrors: zodFieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  try {
    const category = updateCategory(id, parsed.data);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "update",
      entity: "category",
      entityId: category.id,
      detail: category.name,
    });
    return NextResponse.json({ category });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro inesperado";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

  const { id } = await params;
  const category = getCategoryById(id);
  if (!category) return NextResponse.json({ error: "Categoria não encontrada." }, { status: 404 });

  const inUse = one<{ c: number }>("SELECT COUNT(*) AS c FROM products WHERE category_id = ?", id)?.c ?? 0;
  if (inUse > 0) {
    return NextResponse.json(
      {
        error: `Esta categoria tem ${inUse} artigo(s). Mova-os para outra categoria ou desative-a em vez de eliminar.`,
      },
      { status: 409 },
    );
  }

  deleteCategory(id);
  audit({
    actorId: guard.session.adminId,
    actorName: guard.session.displayName,
    action: "delete",
    entity: "category",
    entityId: id,
    detail: category.name,
  });
  return NextResponse.json({ ok: true });
}
