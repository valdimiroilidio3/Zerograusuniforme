import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

/**
 * Single-process SQLite access layer.
 *
 * Why SQLite: no managed database credentials exist for this project. SQLite
 * gives real, transactional, shared persistence (the admin panel and the
 * storefront read/write the same file) without inventing infrastructure. The
 * schema is portable to PostgreSQL when the store provisions one.
 *
 * Security: this module is `server-only`; no DB handle reaches the client.
 * Every query is parameterised.
 */

const STORAGE_DIR = path.join(process.cwd(), "storage");
export const DB_PATH = process.env.ZG_DB_PATH ?? path.join(STORAGE_DIR, "zerograus.db");

let handle: DatabaseSync | null = null;

function readSchema(): string {
  return fs.readFileSync(path.join(process.cwd(), "lib", "db", "schema.sql"), "utf8");
}

export function getDb(): DatabaseSync {
  if (handle) return handle;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(readSchema());
  migrate(db);
  handle = db;
  return db;
}

/**
 * Additive migrations for databases created by an earlier build.
 *
 * schema.sql only runs CREATE TABLE IF NOT EXISTS, so a column added to an
 * existing table never reaches a database that already has the table. These are
 * explicit, idempotent ALTERs — no migration framework for a single SQLite file,
 * but no silent drift either.
 */
function migrate(db: DatabaseSync): void {
  const columns = (table: string): Set<string> =>
    new Set(
      (db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>).map(
        (column) => column.name,
      ),
    );

  if (!columns("product_images").has("color")) {
    db.exec("ALTER TABLE product_images ADD COLUMN color TEXT");
  }

  const variantColumns = columns("product_variants");
  if (!variantColumns.has("color_note")) {
    db.exec("ALTER TABLE product_variants ADD COLUMN color_note TEXT");
  }
  if (!variantColumns.has("type")) {
    db.exec("ALTER TABLE product_variants ADD COLUMN type TEXT");
  }
}

export function closeDb(): void {
  if (handle) {
    handle.close();
    handle = null;
  }
}

export function one<T>(sql: string, ...params: unknown[]): T | undefined {
  const stmt = getDb().prepare(sql);
  return stmt.get(...(params as never[])) as T | undefined;
}

export function many<T>(sql: string, ...params: unknown[]): T[] {
  const stmt = getDb().prepare(sql);
  return stmt.all(...(params as never[])) as T[];
}

export function run(sql: string, ...params: unknown[]): { changes: number; lastId: number } {
  const stmt = getDb().prepare(sql);
  const result = stmt.run(...(params as never[]));
  return { changes: Number(result.changes), lastId: Number(result.lastInsertRowid) };
}

export function transaction<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}
