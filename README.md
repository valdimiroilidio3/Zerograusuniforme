# ZERO GRAUS UNIFORMES®

Premium commerce experience for a Mozambican uniform maker. Next.js 15 App Router,
TypeScript, Tailwind v4, React Three Fiber, and a server-authoritative cart that
prepares orders for WhatsApp.

```
catálogo → produto → carrinho → mensagem WhatsApp pronta → confirmação na loja
```

No payment is processed anywhere. No message is sent automatically. Prices are
always computed on the server from the database.

---

## Quick start

```bash
npm install
npm run db:seed      # creates storage/zerograus.db, demo catalogue, admin user
npm run dev          # http://localhost:3000  ·  /admin for the panel
```

`db:seed` prints the generated admin password **once**. Set `ADMIN_EMAIL` and
`ADMIN_PASSWORD` before seeding to choose your own.

```bash
npm run lint         # ESLint (next/core-web-vitals + TS)
npm run typecheck    # tsc --noEmit
npm test             # Vitest: money, cart pricing, WhatsApp, contrast
npm run build        # production build
npm run e2e          # integration suite against a running server
```

---

## What is real and what is demo

| Area | State |
| --- | --- |
| Catalogue CRUD, auth, cart, WhatsApp order flow | **Real**, persisted in SQLite |
| Product names, references, variant structure | Real uniform *categories* the store carries |
| Prices | **Demo values** (`is_demo = 1`), not the store's 2027 prices |
| Product imagery | **Generated technical flats**, not photographs of real articles |
| Shipping cost / free-shipping threshold | **Demo assumptions**, editable in `/admin` |
| WhatsApp number | **Not configured by default** — the checkout blocks until it is set |

While any published article is flagged demo, the storefront shows a permanent
banner and every demo product page is `noindex`. `npm run db:go-live` archives
them all — and refuses to run until the real catalogue is published.

---

## Documentation

| Document | Contents |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Audit findings, decisions, data flow, performance and 3D strategy |
| [docs/DATA-MODEL.md](docs/DATA-MODEL.md) | Schema, money representation, invariants |
| [docs/SECURITY.md](docs/SECURITY.md) | Auth, sessions, CSRF, CSP, uploads, threat notes |
| [docs/RELEASE.md](docs/RELEASE.md) | Environment variables, deployment, migration, launch checklist |

---

## Project layout

```
app/
  (store)/            storefront: home, catálogo, produto, carrinho, sobre, contacto
  admin/              single authenticated surface (login + dashboard)
  api/                cart pricing, order intents, admin CRUD, uploads
components/
  store/              header, cart drawer, product card, purchase, 3D hero
  admin/              dashboard, editor, table, categories, settings
  ui/                 button, field, marks
lib/
  db/                 schema.sql + parameterised access layer
  repo/               catalogue, products, settings repositories
  money.ts            integer-cent money handling
  cart.ts             server-authoritative pricing
  whatsapp.ts         message + deep-link construction
  auth.ts             scrypt passwords, hashed sessions, CSRF, audit
scripts/              seed, reset, go-live, art generator, e2e
tests/                Vitest unit + database integration suites
docs/                 architecture, model, security, release
```
