# Release

## Environment variables

| Variable | Required | Purpose | Where |
| --- | --- | --- | --- |
| `STORE_WHATSAPP_NUMBER` | **Yes** | Official WhatsApp number, digits only with country code (`258840000000`). Read server-side; takes precedence over the admin panel | Runtime |
| `NEXT_PUBLIC_SITE_URL` | **Yes** in production | Canonical origin used for metadata, sitemap, robots and OG (`https://zerograus.co.mz`) | Build + runtime |
| `NEXT_PUBLIC_STORE_EMAIL` | No | Fallback shop email for the footer/contact page | Build + runtime |
| `ADMIN_EMAIL` | No | Admin login email created by `npm run db:seed` (default `admin@zerograus.co.mz`) | Seed only |
| `ADMIN_PASSWORD` | No | If unset, seeding generates a random password and prints it once. Set it to get a reproducible local admin | Seed only |
| `ZG_DB_PATH` | No | Override the SQLite file location (default `storage/zerograus.db`) | Runtime |
| `NEXT_PUBLIC_STORE_WHATSAPP_NUMBER` | No | Browser-visible fallback; prefer the server-side variable | Build + runtime |

Nothing else is required. There is no secret key in the client bundle; the only
`NEXT_PUBLIC_*` values are a public email and an optional public phone number.

**Fail-closed behaviour:** with no valid WhatsApp number, `POST /api/orders`
returns 503 with an explicit message and the checkout button is disabled. The
site never fabricates a number.

## Photography

Images are a build step, not a runtime concern.

```
assets/photography/<produto>--<cor>.webp   masters — committed, ~3.2 MB, optimised WebP
        │  npm run images
        ▼
public/media/products/<produto>--<cor>-{420,840}.{avif,webp}  + LQIP in the manifest
public/media/hero/hero-0{1,2,3}-{960,1600,2400}.{avif,webp}   + poster
```

The homepage hero is a **three-still rotation**: `hero-01` (single shirt, the
LCP), `hero-02` (folded stack) and `hero-03` (skirt and shirt on hangers). It
cross-fades every 6.5 s, pauses when the tab is hidden, stops for
`prefers-reduced-motion`, and exposes one in-flow segment per still so a
visitor can hold a frame. Only the first still is eager and preloaded; the other
two are lazy. Adding `hero-04.webp` and re-running `npm run images` extends the
rotation with no code change — the page reads the manifest, capped at four.

**A master is named for the colour it shows.** `polo-escolar--azul-marinho.webp`
may only ever be used on the navy polo. This is the whole reason the pipeline
keys on `<produto>--<cor>` instead of a hand-maintained slug map: a hand-written
map is how a white photograph ends up behind a navy swatch, and a parent
ordering from a school list has no way to notice.

`npm run images` discovers masters from filenames and must be re-run whenever one
changes, **before** `npm run db:seed`, because the seeder reads
`public/media/manifest.json` to attach the right file and intrinsic size to each
colourway. Two tests guard this:

- `tests/images.test.ts` fails if the manifest promises a file that is not
  there, or if a photo's name does not match a real product **and** one of that
  product's colours.
- `tests/catalogue.test.ts` fails if a product uses a colour with no profile, or
  a garment type with no plate template.

Each colour gets **two** images: its own photograph (when one has been shot) and
its own technical plate, both tagged with the colour in `product_images.color`.
Choosing a swatch on the product page swaps both, via `ProductColourProvider`.

**The tag is the display name, not the slug** — `Azul-marinho`, matching the
variant row and therefore the swatch's own label. Storing `azul-marinho` there
does not throw: the gallery compares strings, finds no match, and quietly keeps
showing one colour for every swatch. `npm run e2e` now asserts both halves
(the page opens on its own colourway photo, and images are tagged with the
display name) so that regression fails the build instead of the shopfront.

Coverage at the time of writing: **33 of 40 colourways have a generated photograph**.
The remaining 7 fall back to their technical plate, which is per-colour and
correct — no photograph ever stands in for a colour it does not show.

Replacing a product's photography with the store's own: upload it in `/admin`.
Uploaded images take precedence and are served from `/api/uploads` (single
optimised file, not variable width).

## First deploy

```bash
npm ci
npm run build

# one-off, on the server that owns storage/
npm run db:seed                    # or ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run db:seed
STORE_WHATSAPP_NUMBER=258… npm start
```

`storage/` must be a **persistent, writable volume** (SQLite plus uploads). On
platforms with an ephemeral filesystem (e.g. Vercel's serverless functions) the
database resets on deploy — either mount a volume or migrate to PostgreSQL
before launch.

## Launch checklist

- [ ] `STORE_WHATSAPP_NUMBER` set and tested on a real device
- [ ] `NEXT_PUBLIC_SITE_URL` set to the production origin
- [ ] Real catalogue loaded through `/admin` (names, SKUs, prices, photography)
- [ ] Real variant matrix confirmed by the store
- [ ] Shipping cost and free-shipping threshold replaced with the store's policy
- [ ] `npm run db:go-live` — archives every demo article; refuses to run until
      real articles are published
- [ ] Demo banner gone from the storefront — this happens automatically once
      no published article is flagged `is_demo`, so it is a check, not a task
- [ ] Demo product pages now `index, follow` and appear in `sitemap.xml`
- [ ] Admin password rotated; `ADMIN_PASSWORD` unset in the environment
- [ ] `storage/` backed up on a schedule
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` green
- [ ] `npm run e2e` green against the production build
- [ ] Lighthouse / Core Web Vitals checked on a mid-range phone

## Migrating to PostgreSQL

All SQL is confined to `lib/db/index.ts` and `lib/repo/*`. Replace the
`node:sqlite` calls with a `pg` pool, translate the dialect (see
[DATA-MODEL.md](DATA-MODEL.md)), keep the integer-cent convention, and add RLS
policies if the database is ever exposed directly. Nothing in `app/` or
`components/` needs to change.

## What was verified in this environment

**Executed and passing**

| Check | Result |
| --- | --- |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run typecheck` | clean |
| `npm test` | **106 passed** (money, sizes, WhatsApp, cart+DB integration, contrast, image pipeline, catalogue) |
| `npm run build` | success; 103 kB shared JS, no WebGL chunk (removed) |
| `npm run e2e` | **57 assertions passed** against `next start` |
| Go-live behaviour | Verified both states on a production build: with demo articles published the banner, the image disclaimer and `noindex` are present; after archiving them the banner disappears and a real article is `index, follow` and in the sitemap |
| Social card | Rendered the OG PNG and inspected it: 1200×630, brand sans, correct copy |
| Seed / idempotency | 18 products, 6 categories, 73 images (33 colourway photographs + 40 technical plates) generated locally |
| Security headers | CSP, HSTS, nosniff, frame-deny present on responses |
| Upload traversal | blocked (404) |
| Unauthenticated admin read/write | 401 |
| Missing CSRF header | 403 |
| Admin CRUD round-trip | create → duplicate-SKU 409 → negative price 422 → publish → visible on storefront → archive → hidden → delete |
| Money formatting | deterministic, byte-identical server/client |

**Not executed — stated plainly**

| Item | Why | What was done instead |
| --- | --- | --- |
| Automated **visual** regression (screenshot diff) in CI | The Playwright CDN is outside the network allowlist and there is no root to install `libnss3` | Design was verified by screenshotting the production build with a Chromium obtained from npm (`@sparticuz/chromium`, system libs extracted from its own `al2023.tar.br`) driven by `puppeteer-core`, then inspecting at 1440 / 834 / 390 px. That harness is not committed — it was a one-off review, not a test |
| **3D hero** | Removed by request | The WebGL scene, its chunk gating and the SVG specimen are gone. `three`, `@react-three/*` and `@types/three` were uninstalled; the hero is now a three-still rotation of preloaded AVIFs |
| Colourway photography, 7 of 40 | Only ten images can be generated per session on this harness | Each missing colourway keeps its own technical plate, which is colour-correct by construction. A photo is never substituted across colours |
| Lighthouse / CWV field numbers | Needs a browser | Bundle sizes measured; no blocking third-party requests; imagery pre-optimised |
| RLS policies | SQLite has no row-level security; access control is enforced in the server layer | Every admin route resolves the session server-first; documented in SECURITY.md |
| Real-device WhatsApp hand-off | Needs a phone | Message construction and `wa.me` encoding are unit-tested (single encoding, decoded byte-for-byte) |

### Run e2e against the production build

`npm run e2e` talks to whatever is on port 3000. Run it against `npm start`,
not `npm run dev`.

Next's dev compiler regenerates route manifests while files are being compiled,
and a request that arrives mid-compile can be answered with a 500 even though
the route is fine. On this machine that produced roughly one spurious failure
per few runs — always a 500 or an HTML error body where JSON was expected.
Against the production build the same 54 assertions passed five times in a row,
in about 0.4 s per run. Any 500 from `next start` is a real bug; a 500 from
`next dev` during a recompile is not.

## Operational scripts

| Command | Effect |
| --- | --- |
| `npm run db:seed` | Creates schema + demo catalogue + admin. Idempotent; `--force` regenerates |
| `npm run db:reset -- --yes` | **Destructive.** Drops all tables, deletes uploaded images. Refuses without `--yes` |
| `npm run db:go-live -- --confirm` | Archives all demo articles. Refuses if no real article is published |
| `npm run e2e` | Integration suite against a running server |
