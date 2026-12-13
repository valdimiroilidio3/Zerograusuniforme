import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { logout, audit, ADMIN_SESSION_COOKIE } from "@/lib/auth";
import { currentSession } from "@/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const session = await currentSession();
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (session) {
    audit({
      actorId: session.adminId,
      actorName: session.displayName,
      action: "logout",
      entity: "session",
    });
  }
  logout(token);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  response.cookies.set("zg_admin_csrf", "", { path: "/", maxAge: 0 });
  return response;
}
