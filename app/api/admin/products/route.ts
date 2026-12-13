import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { productInputSchema, zodFieldErrors } from "@/lib/validation";
import { createProduct, RepoError } from "@/lib/repo/products";
import { listAdminProducts } from "@/lib/repo/catalog";
import { audit } from "@/lib/auth";
import { formatMZNDetailed } from "@/lib/money";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const url = new URL(request.url);
  const result = listAdminProducts({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    categoryId: url.searchParams.get("categoryId") ?? undefined,
    page: Number(url.searchParams.get("page") ?? 1),
  });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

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
    const product = createProduct(parsed.data);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "create",
      entity: "product",
      entityId: product.id,
      detail: `${product.name} (${product.sku}) — ${formatMZNDetailed(product.basePrice)} — ${product.status}`,
    });
    return NextResponse.json({ product }, { status: 201 });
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
    return NextResponse.json({ error: "Não foi possível criar o artigo." }, { status: 500 });
  }
}
