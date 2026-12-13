import { NextResponse } from "next/server";
import { priceCart } from "@/lib/cart";
import { getSettings } from "@/lib/repo/settings";
import { buildWhatsAppMessage, buildWhatsAppUrl, makeOrderRef } from "@/lib/whatsapp";
import { orderIntentRequestSchema } from "@/lib/validation";
import { one, run } from "@/lib/db";
import { slugifyName } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/orders — validates the cart server-side, records an order *intent*,
 * and returns the prepared WhatsApp deep link.
 *
 * Important semantics: this endpoint does NOT confirm an order. It records the
 * intent so the store can reconcile WhatsApp conversations against the
 * catalogue, and it never contacts WhatsApp itself — the customer opens the
 * link and presses send manually.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = orderIntentRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Não foi possível validar o pedido. Verifique os artigos e quantidades.",
        issues: parsed.error.issues.map((issue) => issue.message),
      },
      { status: 422 },
    );
  }

  const cart = priceCart(parsed.data);

  if (cart.lines.length === 0) {
    return NextResponse.json(
      { error: "O carrinho está vazio ou os artigos já não estão disponíveis." },
      { status: 409 },
    );
  }

  const soldOut = cart.lines.filter((line) => line.issue);
  if (soldOut.length > 0) {
    return NextResponse.json(
      {
        error: `Há artigos esgotados no pedido: ${soldOut.map((l) => l.name).join(", ")}. Remova-os para continuar.`,
      },
      { status: 409 },
    );
  }

  const settings = getSettings();
  if (!settings.whatsappEffective) {
    return NextResponse.json(
      {
        error:
          "O número de WhatsApp da loja ainda não está configurado. Contacte a loja por email enquanto configuramos o atendimento.",
        configured: false,
      },
      { status: 503 },
    );
  }

  let reference = makeOrderRef();
  let attempts = 0;
  while (one("SELECT 1 FROM order_intents WHERE reference = ?", reference) && attempts < 5) {
    reference = makeOrderRef();
    attempts += 1;
  }

  const message = buildWhatsAppMessage({
    cart,
    orderRef: reference,
    customerName: parsed.data.customerName,
    city: parsed.data.city,
    notes: parsed.data.notes,
    intro: settings.orderIntro,
  });

  const url = buildWhatsAppUrl(settings.whatsappEffective, message);
  if (!url) {
    return NextResponse.json({ error: "Número de WhatsApp inválido." }, { status: 503 });
  }

  run(
    `INSERT INTO order_intents (id, reference, total_cents, line_count, item_count, snapshot)
     VALUES (?, ?, ?, ?, ?, ?)`,
    `ord_${reference.toLowerCase().replace(/[^a-z0-9]/g, "")}${slugifyName(reference).slice(0, 4)}`,
    reference,
    cart.pricing.total,
    cart.lines.length,
    cart.itemCount,
    JSON.stringify({
      lines: cart.lines.map((line) => ({
        productId: line.productId,
        variantId: line.variantId,
        sku: line.sku,
        name: line.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.lineTotal,
      })),
      pricing: cart.pricing,
      whatsapp: settings.whatsappEffective,
    }),
  );

  return NextResponse.json(
    {
      reference,
      url,
      message,
      cart,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
