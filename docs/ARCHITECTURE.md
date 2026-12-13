# Architecture

## 1. Audit (Phase 01)

The repository at branch point contained a single 20-byte `README.md`: no
framework, no routes, no data layer, no brand assets, no environment contract.
There was nothing to refactor, so the audit produced **constraints** instead of
a bug list:

| Finding | Consequence |
| --- | --- |
| No existing stack | Stack choice must justify itself against the brief, not against legacy code |
| No real catalogue, photography or prices | Every placeholder needs explicit provenance (`is_demo`) and an exit path |
| No managed database or credentials | Persistence must work without provisioning; schema must stay portable |
| No WhatsApp number | The checkout must fail *closed* with an actionable message |
| No asset rights | No third-party imagery; placeholders are generated locally |

Verified during the audit: Node 22.22 (built-in `node:sqlite` available), npm
reachable, `pt-MZ` Intl present but **inconsistent between ICU builds** — which
directly shaped `lib/money.ts`.

## 2. Stack decisions

| Choice | Why | Rejected alternative |
| --- | --- | --- |
| **Next.js 15 App Router** | Server Components keep the catalogue and prices server-rendered; route handlers give one API surface; first-class metadata/sitemap | SPA + separate API (worse SEO, duplicated validation) |
| **SQLite via `node:sqlite`** | Real transactional persistence with zero provisioning; schema is portable to PostgreSQL | localStorage (not shared, not authoritative); hosted DB (no credentials to invent) |
| **Tailwind v4 + CSS tokens** | Design tokens live in one `@theme` block; utilities stay in the bundle only when used | CSS-in-JS (runtime cost on a content site) |
| **Motion (Framer) not GSAP** | Interface-level motion only; scroll reveals are pure CSS so they degrade without JS | GSAP (a second animation runtime for no gain here) |
| **React Three Fiber, lazy** | The hero needs genuine depth and material response; three adds ~600 kB, so it must never block first paint | Heavy WebGL everywhere (hurts the low-end phones this brand's customers actually use) |
| **sharp** | Upload validation by magic bytes, re-encoding, EXIF stripping, blur placeholders | Trusting `Content-Type` (spoofable) |

## 3. Data flow

### Catalogue (server-rendered)
```
page.tsx (Server Component)
  → lib/repo/catalog.queryCatalog()   parameterised SQL
  → components/store/product-card     no client JS per card
```

Search, category, size, availability and sort are **URL state**, not component
state. Results are therefore shareable, bookmarkable, back-button correct and
server-rendered. `CatalogControls` debounces input and calls `router.replace`.

### Cart (server-authoritative)
```
browser localStorage  →  { productId, variantId, quantity }[]   ← ids only
        │
        ▼
POST /api/cart → zod → priceCart()
                         → resolveCartLines()  reads products/variants from DB
                         → integer money maths
        │
        ▼
   CartSummary (prices, availability, issues)
```

The browser can change **what** it asks for; it can never change **what it
costs**. Any id that no longer resolves is dropped with a user-facing message
rather than priced at zero.

### Order intent
```
POST /api/orders → zod → priceCart() → reject sold-out/empty → buildWhatsAppMessage()
                                   → persist order_intents (snapshot JSON)
                                   → return { reference, url, message }
```
The response is a **prepared message**, not a confirmation. Nothing is sent.

## 4. Money

All amounts are **integer cents of MZN** end to end (DB `INTEGER`, TypeScript
`number` used only for safe-integer counts, never fractional). Formatting is
implemented by hand in `lib/money.ts` because Intl's `pt-PT` output differs
between Node ICU builds (grouping threshold and U+00A0 vs U+202F), which would
produce a hydration mismatch and, worse, an ambiguous figure on a commercial
document. See [DATA-MODEL.md](DATA-MODEL.md).

## 5. Motion & hero strategy

The hero renders in three tiers, chosen at runtime:

1. **WebGL scene** (`components/store/three/hero-scene.tsx`) — glass specimen
   plate, engraved 0° ring, studio lightformers. Mounted only when: viewport
   ≥ 1024 px, no `prefers-reduced-motion`, no `save-data`, ≥ 4 cores, WebGL
   available, and the hero is on screen (IntersectionObserver unmounts it).
2. **Static specimen** (`StaticSpecimen`) — an SVG engraving of the same object.
   This is the default and is a finished composition, not a loading state.
3. No-JS — identical to (2); nothing depends on JavaScript to be legible.

Scroll reveals use CSS `animation-timeline: view()` behind `@supports` and
`prefers-reduced-motion`. Content is never hidden waiting for an animation: if
the feature or the JS is absent, elements simply render at full opacity.

## 6. Performance

- Shared first-load JS: **103 kB**. Heaviest page: cart at 140 kB. 3D is a
  separate lazy chunk.
- All catalogue imagery is pre-optimised WebP served with
  `Cache-Control: immutable`; cards are plain `<img>` with explicit
  `loading`/`decoding` because Next's optimiser would re-encode already-final
  assets per request.
- One SQL statement per list query; variant summaries are hydrated for the whole
  page in a single follow-up query (no N+1).
- Admin is a separate 119 kB surface; the dashboard fetches on explicit action,
  never polls.

## 7. Testing

| Suite | Scope |
| --- | --- |
| `tests/money.test.ts` | Formatting, parsing, rounding, overflow, float-drift |
| `tests/whatsapp.test.ts` | Message content, honesty guarantees, single-encoding, ref format |
| `tests/cart-integration.test.ts` | Real SQLite: pricing, overrides, merging, sold-out, shipping, LIKE escaping, pagination clamping |
| `tests/a11y-contrast.test.ts` | Every token pair against WCAG 2.2 AA |
| `scripts/e2e.mjs` | Running server: pages, search/sort/filter, 404, cart, order intent, auth, CSRF, admin CRUD round-trip, security headers, upload traversal |

See [RELEASE.md](RELEASE.md) for what could **not** be executed in this
environment and why.
