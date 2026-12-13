import { NextResponse } from "next/server";
import { currentSession, guardMutation } from "@/lib/server/session";
import { settingsInputSchema, zodFieldErrors } from "@/lib/validation";
import { getSettings, saveSettings } from "@/lib/repo/settings";
import { audit } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return NextResponse.json(
    { settings: getSettings() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(request: Request) {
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

  const parsed = settingsInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Verifique os campos assinalados.", fieldErrors: zodFieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  saveSettings(parsed.data);
  audit({
    actorId: guard.session.adminId,
    actorName: guard.session.displayName,
    action: "update",
    entity: "settings",
    detail: "Configurações comerciais atualizadas",
  });
  return NextResponse.json({ settings: getSettings() });
}
