import "server-only";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, ADMIN_CSRF_HEADER } from "@/lib/constants";
import { resolveSession, verifyCsrf, type ResolvedSession } from "@/lib/auth";

/** Reads the HttpOnly session cookie and resolves it (or null). */
export async function currentSession(): Promise<ResolvedSession | null> {
  const store = await cookies();
  return resolveSession(store.get(ADMIN_SESSION_COOKIE)?.value);
}

export interface GuardResult {
  ok: boolean;
  status: number;
  message: string;
  session: ResolvedSession | null;
}

/**
 * Guard for every mutating admin request.
 * 1. Requires a valid, unexpired session cookie.
 * 2. Requires the `x-zg-csrf` header to hash-match the session's stored CSRF
 *    secret, so a cross-site form POST cannot mutate the catalogue even if
 *    cookies were attached (SameSite=Lax is the second layer).
 */
export function guardMutation(request: Request, session: ResolvedSession | null): GuardResult {
  if (!session) {
    return { ok: false, status: 401, message: "Sessão expirada. Inicie sessão novamente.", session: null };
  }
  const csrf = request.headers.get(ADMIN_CSRF_HEADER) ?? undefined;
  if (!verifyCsrf(csrf, session)) {
    return { ok: false, status: 403, message: "Token de segurança inválido.", session };
  }
  return { ok: true, status: 200, message: "", session };
}
