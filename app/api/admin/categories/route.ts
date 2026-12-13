import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { categoryInputSchema, zodFieldErrors } from "@/lib/validation";
import { createCategory, listCategories } from "@/lib/repo/catalog";
import { audit } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return NextResponse.json(
    { categories: listCategories({ includeInactive: true }) },
    { headers: { "Cache-Control": "no-store" } },
  );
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

  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Verifique os campos assinalados.", fieldErrors: zodFieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  try {
    const category = createCategory(parsed.data);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "create",
      entity: "category",
      entityId: category.id,
      detail: category.name,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Não foi possível criar a categoria." }, { status: 500 });
  }
}
