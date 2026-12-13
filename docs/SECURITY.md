# Security

## Authentication

- Passwords: **scrypt** (N=16384, r=8, p=1, 64-byte key, 16-byte random salt),
  stored as `scrypt$N$r$p$salt$hash`. Verification uses `timingSafeEqual`.
- Login performs the same expensive hash work whether or not the account
  exists, so response time does not reveal registered emails.
- Failed attempts are throttled per IP: 8 attempts / 15 minutes → HTTP 429.
  (In-memory; a multi-instance deployment must move this to the database —
  noted in RELEASE.md.)
- There is **no default password in source**. `npm run db:seed` generates a
  random one and prints it once, or accepts `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

## Sessions

- 32 random bytes; the database stores only the **SHA-256 hash**.
- Cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production, 8-hour TTL.
- Expired sessions are deleted opportunistically on login and on access.
- `resolveSession()` joins `sessions → profiles`, so a revoked admin loses
  access immediately.

## CSRF

Double-submit with server-side verification:

1. At login the server issues a random CSRF token in a **JS-readable** cookie
   (`SameSite=Strict`) and stores its hash on the session row.
2. Every mutating admin request must send `x-zg-csrf` with the token.
3. The server hashes the header value and `timingSafeEqual`s it against the
   session row.

A cross-site attacker can cause a request but cannot read the cookie, so cannot
produce a valid header. Verified by `scripts/e2e.mjs` ("write without CSRF
rejected (403)").

## Authorisation

Every admin route resolves the session server-side first. The client never
decides whether it is authorised: `/admin` renders the login form or the
dashboard based on the HttpOnly cookie alone. Unauthenticated writes and reads
both return 401 — tested.

## Content Security Policy

Set in `next.config.ts`. The app ships **no inline scripts of its own** (scroll
reveals are CSS-only), which makes a strict policy practical:

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' blob: data:; font-src 'self'; connect-src 'self';
worker-src 'self' blob:; object-src 'none'; base-uri 'self';
form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

`'unsafe-inline'` for styles is required by Next's streamed CSS; `'unsafe-eval'`
is added **only** in development for HMR. Plus `X-Content-Type-Options`,
`X-Frame-Options: DENY`, `Referrer-Policy`, COOP/CORP, `Permissions-Policy`
and HSTS.

## Uploads

`POST /api/admin/upload` (session + CSRF required):

1. Size cap **before decoding** (8 MB).
2. Format detected from **magic bytes** via sharp — client `Content-Type` and
   filename are ignored.
3. Only `jpeg|png|webp|avif`; pixel limit 80 MP (decompression-bomb guard).
4. Fully **re-encoded to WebP** — strips EXIF/GPS and neutralises embedded
   payloads.
5. Filename generated server-side (random hex) — no traversal, no user
   extension.
6. Uploads live in `storage/uploads`, **outside** `public/`, and are served by
   `/api/uploads/[file]` with a strict filename regex, a `path.basename`
   re-check, and `nosniff`.

Traversal is covered by the e2e suite (`/api/uploads/..%2F..%2Fpackage.json`
→ 404).

## Data exposure

- No secret is referenced outside `server-only` modules; `lib/db`, `lib/auth`,
  `lib/repo/*` and `lib/server/*` all import `server-only`.
- Errors returned to clients never include stack traces, SQL or internal ids in
  full (`Produto indisponível (ref. …)` uses a 6-character suffix).
- `order_intents` stores only what the customer typed; no credentials, no
  payment data (none exists).
- Admin pages are `noindex, nocache` and send `Cache-Control: no-store`.

## Known limitations (documented, not hidden)

| Limitation | Impact | Mitigation path |
| --- | --- | --- |
| Single-process SQLite | No horizontal scaling | Migrate `lib/db` to PostgreSQL |
| In-memory login throttle | Resets on restart; per-instance | Move to a `login_attempts` table |
| No email verification / password reset | Admin recovery is manual (`db:seed --force`) | Add reset tokens when mail exists |
| Product JSON-LD emitted for real products only | Demo items are not indexable | Automatic via `is_demo` |
