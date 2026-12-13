/**
 * TRANSITION OUT OF DEMO MODE.
 *
 * The storefront publishes demo articles with a visible warning and `noindex`.
 * Before launch the store must load its real catalogue; this script then:
 *
 *   1. refuses to run if demo articles are still published (so nobody ships
 *      placeholder prices by accident),
 *   2. marks every remaining demo article as `archived`,
 *   3. reports what is left published.
 *
 * Usage:
 *   npm run db:go-live -- --confirm
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const dbPath = process.env.ZG_DB_PATH ?? path.join(process.cwd(), "storage", "zerograus.db");
const confirmed = process.argv.includes("--confirm");

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON;");

const published = db
  .prepare("SELECT COUNT(*) AS c FROM products WHERE status = 'published'")
  .get().c;
const demoPublished = db
  .prepare("SELECT COUNT(*) AS c FROM products WHERE status = 'published' AND is_demo = 1")
  .get().c;
const realPublished = published - demoPublished;

console.log("\nZERO GRAUS® — verificação de lançamento\n");
console.log(`  publicados:        ${published}`);
console.log(`  · demonstração:    ${demoPublished}`);
console.log(`  · reais:           ${realPublished}`);

if (realPublished === 0) {
  console.error(
    "\n  Bloqueado: nenhum artigo real publicado.\n" +
      "  Crie o catálogo comercial no painel /admin antes de sair do modo demonstração.\n",
  );
  db.close();
  process.exit(1);
}

if (!confirmed) {
  console.log(
    "\n  Pronto a arquivar os artigos de demonstração.\n" +
      "  Confirme com:  npm run db:go-live -- --confirm\n",
  );
  db.close();
  process.exit(0);
}

const result = db
  .prepare(
    "UPDATE products SET status = 'archived', updated_at = ? WHERE is_demo = 1 AND status <> 'archived'",
  )
  .run(new Date().toISOString());

console.log(`\n  ${result.changes} artigo(s) de demonstração arquivados.`);
console.log("  A loja deixa de mostrar o aviso de demonstração quando o último for arquivado.\n");
db.close();
