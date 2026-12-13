import { NextResponse } from "next/server";
import { login, audit, ADMIN_SESSION_COOKIE } from "@/lib/auth";
import { ADMIN_CSRF_COOKIE } from "@/lib/constants";
import { adminLoginSchema } from "@/lib/validation";
import { SESSION_TTL_MS } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * In-memory throttle for credential stuffing attempts. Keyed by client IP.
 * Single-process deployment → acceptable; when scaled horizontally this must
 * move to the database (documented in docs/RELEASE.md).
 */
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "local").trim();
}

function isThrottled(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function registerFailure(key: string): void {
  const entry = attempts.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export async function POST(request: Request) {
  const key = clientKey(request);
  if (isThrottled(key)) {
    return NextResponse.json(
      { error: "Demasiadas tentativas. Tente novamente dentro de 15 minutos." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Introduza email e palavra-passe válidos." }, { status: 422 });
  }

  try {
    const result = login(parsed.data.email, parsed.data.password);
    attempts.delete(key);
    audit({
      actorId: result.user.id,
      actorName: result.user.displayName,
      action: "login",
      entity: "session",
      detail: `Início de sessão (${result.user.email})`,
    });

    const response = NextResponse.json({
      user: { displayName: result.user.displayName, role: result.user.role },
      expiresAt: result.expiresAt,
    });
    // Session: HttpOnly, unreadable by JS.
    response.cookies.set(ADMIN_SESSION_COOKIE, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });
    // CSRF: deliberately READABLE by JS so the admin client can echo it in the
    // x-zg-csrf header (double-submit). The server still hashes it against the
    // session row, so a stolen cookie alone cannot mutate the catalogue.
    response.cookies.set(ADMIN_CSRF_COOKIE, result.csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });
    return response;
  } catch {
    registerFailure(key);
    return NextResponse.json({ error: "Credenciais inválidas." }, { status: 401 });
  }
}
