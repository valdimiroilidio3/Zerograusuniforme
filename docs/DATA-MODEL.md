# Data model

Canonical schema: [`lib/db/schema.sql`](../lib/db/schema.sql). SQLite dialect,
designed to port to PostgreSQL (see the mapping table at the end).

## Entities

```
profiles ──< sessions
categories ──< products ──< product_variants
                      └──< product_images
settings            (key/value commercial configuration)
admin_audit         (who changed what, when)
order_intents       (server-validated snapshots of prepared orders)
```

### products
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PK | `prd_` + random hex |
| `sku` | TEXT UNIQUE | Human reference, printed on documents |
| `slug` | TEXT UNIQUE | URL segment, accent-stripped |
| `base_price` | INTEGER | **Integer cents MZN**, `>= 0`, `CHECK` enforced |
| `currency` | TEXT | Constant `'MZN'`, `CHECK` enforced |
| `status` | TEXT | `draft` \| `published` \| `archived` |
| `is_demo` | INTEGER | `0`/`1`. Drives the storefront banner + `noindex` + sitemap exclusion |
| `data_source` | TEXT | `seed` \| `admin` — provenance for support |
| `primary_image` | TEXT | Denormalised cover for list queries (kept in sync on write) |

### product_variants
`size`, `color`, `color_hex`, `price_override`, `stock_quantity`,
`is_available`. Unique on `(product_id, sku)`.

Deliberate nullable semantics:

- `price_override = NULL` → use `products.base_price`.
- `stock_quantity = NULL` → **stock is not tracked**. This is the default for
  the seeded catalogue, because the store has not confirmed stock levels and we
  refuse to invent them. Availability is then governed by `is_available`.
- `stock_quantity = 0` → explicitly out of stock.

### Money representation

**Every monetary value is an integer number of cents.** There is no `REAL`
column, no float arithmetic and no `parseFloat` in a pricing path.

Why this matters concretely: `0.1 + 0.2 !== 0.3` in IEEE-754. A cart of 7 items
at 1 999,00 MT must total exactly 13 993,00 MT — `multiply()` throws on a
non-integer input rather than rounding quietly.

`lib/money.ts` is the only module allowed to format or parse currency:

| Function | Behaviour |
| --- | --- |
| `formatMZN(245000)` | `2 450 MT` — catalogue |
| `formatMZNDetailed(245000)` | `2 450,00 MT` — cart |
| `formatMZNChat(cents)` | Same, with normal spaces, for WhatsApp |
| `parsePriceToCents("2 450,00")` | `245000`; returns `null` on ambiguity |
| `multiply`, `sum` | Throw `RangeError` on invalid input |

Formatting is hand-rolled rather than `Intl.NumberFormat`. Verified cause:
Node 22's `pt-PT` ICU does not group four-digit numbers while browsers do, and
the separator is U+00A0 in some builds and U+202F in others. Server and client
must emit byte-identical strings, so grouping is explicit and uses U+00A0
(chat output substitutes a normal space, because WhatsApp clients normalise
NBSP inconsistently).

### order_intents

Written by `POST /api/orders` **after** the cart has been re-priced from the
database. Stores the reference, integer-cent totals and a JSON snapshot of the
validated lines. Purpose: reconcile WhatsApp conversations against catalogue
state without pretending the site confirms orders. No customer PII is required
(name/city/notes are optional and only persisted if typed).

## Invariants enforced in code and DB

1. `base_price >= 0` and `price_override IS NULL OR price_override >= 0`.
2. Product SKU and slug are globally unique; the slug is de-duplicated with a
   `-2`, `-3` suffix rather than overwriting.
3. Deleting a product referenced by an `order_intents` snapshot **archives it
   instead**, preserving history.
4. Deleting a category that still has products is refused (409) — the operator
   is told to move articles or deactivate it.
5. A variant id supplied by the client must belong to the product it is sent
   with; otherwise the line is rejected.
6. Storefront queries always filter `status = 'published'`.

## Porting to PostgreSQL

| SQLite | PostgreSQL |
| --- | --- |
| `TEXT` ids | `TEXT` (keep) or `UUID` |
| `INTEGER` booleans | `BOOLEAN` |
| `INTEGER` cents | `BIGINT` |
| `strftime(...,'now')` | `now()` / `timestamptz` |
| `PRAGMA journal_mode=WAL` | not needed |
| `LIKE ... ESCAPE '\'` | `ILIKE` (nicer for search) |

`lib/repo/*` is the only place holding SQL; swapping the driver means editing
`lib/db/index.ts` and those repositories, not the UI.
