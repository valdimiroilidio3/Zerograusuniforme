import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { duplicateProduct } from "@/lib/repo/products";
import { audit } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok || !guard.session) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }
  const { id } = await params;
  try {
    const product = duplicateProduct(id);
    audit({
      actorId: guard.session.adminId,
      actorName: guard.session.displayName,
      action: "duplicate",
      entity: "product",
      entityId: product.id,
      detail: `Cópia de ${id}`,
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Não foi possível duplicar o artigo." }, { status: 500 });
  }
}
