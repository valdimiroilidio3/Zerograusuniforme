import "server-only";
import crypto from "node:crypto";
import { one, many, run, nowIso, newId } from "@/lib/db";
import { ADMIN_SESSION_COOKIE } from "@/lib/constants";
import type { AdminSession } from "@/lib/types";

/**
 * Administrative authentication.
 *
 * - Passwords: scrypt (N=16384, r=8, p=1) with 16-byte random salt stored as
 *   `scrypt$N$r$p$<salt>$<hash>`; verification uses timingSafeEqual.
 * - Sessions: 32 random bytes, persisted ONLY as a SHA-256 hash. The raw token
 *   lives in an HttpOnly, SameSite=Lax cookie — unreadable by JavaScript.
 * - CSRF: a per-session random token whose hash is stored in the DB and compared
 *   against the `x-zg-csrf` header on every mutating request.
 * - Bootstrap: ADMIN_EMAIL / ADMIN_PASSWORD env vars, or the credentials printed
 *   by `npm run db:seed`. No hardcoded default password exists in source.
 */

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;
export const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password.normalize("NFKC"), salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = stored.split("$");
    if (scheme !== "scrypt") return false;
    const salt = Buffer.from(saltB64, "base64");
    const expected = Buffer.from(hashB64, "base64");
    const actual = crypto.scryptSync(password.normalize("NFKC"), salt, expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: 64 * 1024 * 1024,
    });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

interface ProfileRow {
  id: string;
  email: string;
  role: "owner" | "editor";
  display_name: string;
  password_hash: string;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: "owner" | "editor";
}

export function createAdminUser(params: {
  email: string;
  password: string;
  displayName: string;
  role?: "owner" | "editor";
}): AdminUser {
  const email = params.email.trim().toLowerCase();
  const id = newId("adm");
  run(
    `INSERT INTO profiles (id, email, role, display_name, password_hash)
     VALUES (?, ?, ?, ?, ?)`,
    id,
    email,
    params.role ?? "owner",
    params.displayName,
    hashPassword(params.password),
  );
  return { id, email, displayName: params.displayName, role: params.role ?? "owner" };
}

export function adminUserCount(): number {
  return one<{ c: number }>("SELECT COUNT(*) AS c FROM profiles")?.c ?? 0;
}

export interface LoginResult {
  token: string;
  csrfToken: string;
  expiresAt: string;
  user: AdminUser;
}

/** Verifies credentials and opens a session. Throws on invalid credentials. */
export function login(email: string, password: string): LoginResult {
  const profile = one<ProfileRow>(
    "SELECT id, email, role, display_name, password_hash FROM profiles WHERE email = ?",
    email.trim().toLowerCase(),
  );
  // Perform the same expensive work whether or not the account exists, so the
  // response time does not reveal which emails are registered.
  const stored = profile?.password_hash ?? hashPassword("placeholder-timing-pad");
  const valid = verifyPassword(password, stored);
  if (!profile || !valid) throw new Error("Credenciais inválidas.");

  const token = randomToken();
  const csrfToken = randomToken(24);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  run(
    "INSERT INTO sessions (token_hash, admin_id, csrf_hash, expires_at) VALUES (?, ?, ?, ?)",
    sha256(token),
    profile.id,
    sha256(csrfToken),
    expiresAt,
  );
  run("DELETE FROM sessions WHERE expires_at < ?", nowIso());

  return {
    token,
    csrfToken,
    expiresAt,
    user: {
      id: profile.id,
      email: profile.email,
      displayName: profile.display_name,
      role: profile.role,
    },
  };
}

export interface ResolvedSession {
  adminId: string;
  displayName: string;
  role: "owner" | "editor";
  csrfHash: string;
  expiresAt: string;
}

export function resolveSession(token: string | undefined): ResolvedSession | null {
  if (!token) return null;
  const row = one<{
    admin_id: string;
    csrf_hash: string;
    expires_at: string;
    display_name: string;
    role: "owner" | "editor";
  }>(
    `SELECT s.admin_id, s.csrf_hash, s.expires_at, p.display_name, p.role
       FROM sessions s JOIN profiles p ON p.id = s.admin_id
      WHERE s.token_hash = ?`,
    sha256(token),
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
    return null;
  }
  return {
    adminId: row.admin_id,
    displayName: row.display_name,
    role: row.role,
    csrfHash: row.csrf_hash,
    expiresAt: row.expires_at,
  };
}

export function verifyCsrf(token: string | undefined, session: ResolvedSession | null): boolean {
  if (!token || !session) return false;
  const a = Buffer.from(sha256(token));
  const b = Buffer.from(session.csrfHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function logout(token: string | undefined): void {
  if (!token) return;
  run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
}

export function toAdminSession(session: ResolvedSession, csrfToken: string): AdminSession {
  return {
    adminId: session.adminId,
    displayName: session.displayName,
    role: session.role,
    csrfToken,
    expiresAt: session.expiresAt,
  };
}

/* -------------------------------- audit -------------------------------- */

export function audit(params: {
  actorId?: string | null;
  actorName: string;
  action: string;
  entity: string;
  entityId?: string | null;
  detail?: string;
}): void {
  run(
    `INSERT INTO admin_audit (id, actor_id, actor_name, action, entity, entity_id, detail)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    newId("aud"),
    params.actorId ?? null,
    params.actorName,
    params.action,
    params.entity,
    params.entityId ?? null,
    params.detail ?? "",
  );
}

export interface AuditEntry {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  detail: string;
  createdAt: string;
}

export function auditLog(limit = 40): AuditEntry[] {
  return many<{
    id: string;
    actor_name: string;
    action: string;
    entity: string;
    detail: string;
    created_at: string;
  }>(
    `SELECT id, actor_name, action, entity, detail, created_at
       FROM admin_audit ORDER BY created_at DESC LIMIT ?`,
    limit,
  ).map((r) => ({
    id: r.id,
    actorName: r.actor_name,
    action: r.action,
    entity: r.entity,
    detail: r.detail,
    createdAt: r.created_at,
  }));
}

export { ADMIN_SESSION_COOKIE };
