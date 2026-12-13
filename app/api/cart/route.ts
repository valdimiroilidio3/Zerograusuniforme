import { NextResponse } from "next/server";
import { priceCart } from "@/lib/cart";
import { cartRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/cart — re-prices a set of (productId, variantId, quantity) refs.
 * Rate limiting is intentionally light: the endpoint is read-only and cheap,
 * and pricing cannot be manipulated from the client.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = cartRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados do carrinho inválidos.", issues: parsed.error.issues.map((i) => i.message) },
      { status: 422 },
    );
  }

  try {
    const cart = priceCart(parsed.data);
    return NextResponse.json({ cart }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Não foi possível calcular o carrinho." }, { status: 500 });
  }
}
