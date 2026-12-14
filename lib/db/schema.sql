-- ZERO GRAUS® — canonical schema (SQLite dialect).
-- Port notes for PostgreSQL are in docs/RELEASE.md; the shape is portable
-- (INTEGER cents, TEXT ids, ISO timestamps, INTEGER 0/1 booleans).

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS profiles (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  role          TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('owner','editor')),
  display_name  TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  csrf_hash  TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS products (
  id            TEXT PRIMARY KEY,
  sku           TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT NOT NULL DEFAULT '',
  category_id   TEXT REFERENCES categories(id) ON DELETE SET NULL,
  base_price    INTEGER NOT NULL CHECK (base_price >= 0),   -- integer cents, MZN
  currency      TEXT NOT NULL DEFAULT 'MZN' CHECK (currency = 'MZN'),
  primary_image TEXT,
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_demo       INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1)),
  data_source   TEXT NOT NULL DEFAULT 'admin',
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS product_variants (
  id             TEXT PRIMARY KEY,
  product_id     TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku            TEXT NOT NULL,
  size           TEXT,
  color          TEXT,
  color_hex      TEXT,
  -- What this colourway is, in the store's own words, and what garment type it
  -- is. Stored per variant because colour is not cosmetic: the checked cloth is
  -- a different article from the plain shirt, and its copy must say so.
  color_note     TEXT,
  type           TEXT,
  price_override INTEGER CHECK (price_override IS NULL OR price_override >= 0),
  stock_quantity INTEGER,
  is_available   INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0,1)),
  sort_order     INTEGER NOT NULL DEFAULT 0,
  UNIQUE (product_id, sku)
);

CREATE TABLE IF NOT EXISTS product_images (
  id         TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url  TEXT NOT NULL,
  alt_text   TEXT NOT NULL DEFAULT '',
  width      INTEGER,
  height     INTEGER,
  blur_data  TEXT,
  -- Colourway this image shows, as the variant display name (Azul-marinho, Branco…).
  -- NULL means the image is not colour-specific. Present because a school list
  -- is read by colour: picking "azul-marinho" must show navy, never the colour
  -- that happened to be photographed first.
  color      TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS admin_audit (
  id          TEXT PRIMARY KEY,
  actor_id    TEXT,
  actor_name  TEXT NOT NULL,
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   TEXT,
  detail      TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS order_intents (
  id           TEXT PRIMARY KEY,
  reference    TEXT NOT NULL UNIQUE,
  total_cents  INTEGER NOT NULL CHECK (total_cents >= 0),
  line_count   INTEGER NOT NULL,
  item_count   INTEGER NOT NULL,
  snapshot     TEXT NOT NULL,          -- JSON of server-validated lines
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_products_status   ON products(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_variants_product  ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_images_product    ON product_images(product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry   ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_created     ON admin_audit(created_at DESC);
