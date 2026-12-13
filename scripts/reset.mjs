/**
 * DANGEROUS: drops every table in the ZERO GRAUS database.
 * Requires an explicit confirmation flag so it can never run by accident.
 *
 *   npm run db:reset -- --yes
 */
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

if (!process.argv.includes("--yes")) {
  console.error(
    "\n  Abortado. Este comando apaga TODOS os dados (produtos, categorias, sessões).\n" +
      "  Para confirmar:  npm run db:reset -- --yes\n",
  );
  process.exit(1);
}

const dbPath = process.env.ZG_DB_PATH ?? path.join(process.cwd(), "storage", "zerograus.db");
if (!fs.existsSync(dbPath)) {
  console.log("  Nada a limpar: a base de dados não existe.");
  process.exit(0);
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = OFF;");
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
  .all()
  .map((row) => row.name);

for (const table of tables) db.exec(`DROP TABLE IF EXISTS "${table}"`);
db.close();

for (const suffix of ["", "-wal", "-shm"]) {
  const file = `${dbPath}${suffix}`;
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const uploads = path.join(process.cwd(), "storage", "uploads");
if (fs.existsSync(uploads)) {
  for (const file of fs.readdirSync(uploads)) {
    if (file === ".gitkeep") continue;
    fs.unlinkSync(path.join(uploads, file));
  }
}

console.log("  Base de dados e imagens carregadas foram removidas.");
console.log("  Reponha o catálogo com: npm run db:seed\n");
