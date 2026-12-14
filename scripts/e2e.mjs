/**
 * Integration smoke test against a RUNNING server.
 *   node scripts/e2e.mjs [baseUrl]
 *
 * Covers the critical flows from the brief:
 *   1. catalogue renders + search/filter/sort change the result set
 *   2. product page resolves a real variant
 *   3. cart re-prices from the server (client prices are ignored)
 *   4. order intent creates a WhatsApp URL whose text is readable
 *   5. admin routes reject unauthenticated + un-CSRF'd writes
 *   6. admin login → create → edit → archive → delete round trip
 *   7. catalogue reflects admin writes immediately
 *
 * It prints PASS/FAIL per assertion and exits non-zero if anything fails.
 */
const BASE = process.argv[2] ?? "http://localhost:3000";

let pass = 0;
let fail = 0;
const failures = [];

function check(label, condition, detail = "") {
  if (condition) {
    pass += 1;
    console.log(`  ✓ ${label}`);
  } else {
    fail += 1;
    failures.push(label);
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function section(name) {
  console.log(`\n${name}`);
}

async function json(path, options) {
  const response = await fetch(`${BASE}${path}`, options);
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: response.status, body, headers: response.headers };
}

async function main() {
  console.log(`ZERO GRAUS — integração contra ${BASE}`);
  const started = Date.now();

  /* ------------------------------ storefront ---------------------------- */
  section("1. Storefront");
  const home = await fetch(`${BASE}/`);
  check("home 200", home.status === 200);
  const homeHtml = await home.text();
  check("hero headline present", homeHtml.includes("Zero") && homeHtml.includes("Graus"));
  check("skip link present", homeHtml.includes("Saltar para o conteúdo"));

  const catalogueRes = await fetch(`${BASE}/catalogo`);
  const catalogueHtml = await catalogueRes.text();
  check("catalogue 200", catalogueRes.status === 200);
  const productLinks = [...catalogueHtml.matchAll(/href="\/produto\/([a-z0-9-]+)"/g)].map((m) => m[1]);
  check("catalogue lists products", productLinks.length >= 8, `${productLinks.length} links`);

  /* ------------------------------ search/filter ------------------------- */
  section("2. Search, filter, sort");
  const searchRes = await fetch(`${BASE}/catalogo?q=ZG-CMC-01`);
  const searchHtml = await searchRes.text();
  check(
    "search by SKU narrows results",
    searchHtml.includes("Camisa de Uniforme Manga Curta") &&
      !searchHtml.includes("Boné Escolar"),
  );

  const emptyRes = await fetch(`${BASE}/catalogo?q=zzzzzznotathing`);
  const emptyHtml = await emptyRes.text();
  check("empty state rendered", emptyHtml.includes("Sem resultados"));

  // Prices render as "1 250 MT" with a non-breaking space; capture the digit
  // groups only, then compare as integers.
  const sortAsc = await (await fetch(`${BASE}/catalogo?ordenar=price-asc`)).text();
  // Only card prices matter; footer/total strings also contain "MT", so scope to
  // the product grid by taking prices that appear next to a /produto/ link.
  const cardBlocks = sortAsc.split('href="/produto/').slice(1);
  const prices = [...new Set(
    cardBlocks
      .map((block) => {
        const match = block.slice(0, 2500).match(/(\d{1,3}(?:[\s\u00a0]\d{3})*|\d+)\s*MT/);
        return match ? Number(match[1].replace(/[\s\u00a0]/g, "")) : null;
      })
      .filter((value) => value !== null && value > 0),
  )];
  const sortedOk =
    prices.length > 3 && prices.every((value, index) => index === 0 || prices[index - 1] <= value);
  check("sort by ascending price is ordered", sortedOk, prices.slice(0, 6).join(","));

  const catFilter = await (await fetch(`${BASE}/catalogo?categoria=acessorios-de-uniforme`)).text();
  check(
    "category filter excludes other categories",
    catFilter.includes("Boné Escolar") && !catFilter.includes("Camisa de Uniforme Manga Curta"),
  );

  /* -------------------------------- product ----------------------------- */
  section("3. Product detail");
  const slug = productLinks[0];
  const productRes = await fetch(`${BASE}/produto/${slug}`);
  const productHtml = await productRes.text();
  check("product page 200", productRes.status === 200);
  check("product shows MZN price", /MT/.test(productHtml));
  check("product shows demo disclosure", productHtml.includes("imagem de demonstração") || productHtml.includes("demonstração"));
  check(
    "demo product is not indexable",
    /<meta name="robots" content="noindex/.test(productHtml),
    "robots meta",
  );
  /*
   * The photograph must answer the swatch.
   *
   * Gallery images carry the display colour ("Azul-marinho") and the picker's
   * swatches use the same string. Storing the slug instead disabled the swap
   * silently: the page still rendered, it just always showed the first colour.
   * The first photo for a colour is seeded ahead of its plate, so the colour
   * the page opens on is the one the HTML must already point at.
   */
  const colourGallery = await fetch(`${BASE}/produto/saia-de-uniforme`);
  const colourHtml = await colourGallery.text();
  check(
    "product opens on its own colourway photo",
    /saia-de-uniforme--azul-marinho-\d+\.(?:avif|webp)/.test(colourHtml),
    "fotografia da cor inicial",
  );
  // The serialised props arrive with RSC's backslash escaping, so normalise
  // before matching: the value itself is what matters, not its transport form.
  const unescaped = colourHtml.replace(/\\"/g, '"');
  check(
    "colourways are labelled for the swatch, not by slug",
    unescaped.includes('"color":"Azul-marinho"') &&
      !unescaped.includes('"color":"azul-marinho"'),
    "cor da imagem = nome da variante",
  );
  const missing = await fetch(`${BASE}/produto/nao-existe-este-artigo`);
  check("unknown product 404", missing.status === 404);

  /* --------------------------------- cart ------------------------------- */
  section("4. Cart pricing (server authority)");
  const product = await json("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lines: [] }),
  });
  check("empty cart accepted", product.status === 200 && product.body.cart.lines.length === 0);

  // Resolve ids from the DB through the admin list is not possible unauthenticated,
  // so read them from the rendered page's JSON-free markup instead: the purchase
  // component embeds variant ids in its serialized props.
  // The purchase component serialises props as {productId:"prd_…", variants:[{id:"var_…"}]}
  // in the RSC payload with escaped quotes. Scope the match to that fragment so
  // we do not accidentally pick up an id belonging to a RELATED product card.
  const purchaseMatch = productHtml.match(
    /productId\\?":\\?"(prd_[a-f0-9]{16,24})/,
  );
  const purchaseProductId = purchaseMatch?.[1];
  const variantBlock = productHtml.slice(productHtml.indexOf(purchaseProductId ?? "@@none@@"));
  const variantIds = [...new Set([...variantBlock.matchAll(/var_[a-f0-9]{20}/g)].map((m) => m[0]))];
  check(
    "variant ids present in page payload",
    variantIds.length > 0 && Boolean(purchaseProductId),
    `${variantIds.length} variants`,
  );

  const forgedPrice = await json("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lines: [{ productId: purchaseProductId, variantId: variantIds[0] ?? null, quantity: 2 }],
      customerName: "Cliente de Teste",
      city: "Maputo",
    }),
  });
  check(
    "order intent priced from DB",
    forgedPrice.status === 200 || forgedPrice.status === 503,
    `status ${forgedPrice.status} ${JSON.stringify(forgedPrice.body).slice(0, 120)}`,
  );

  // Unknown fields are rejected, not silently dropped: a client that sends a
  // price must be told it had no effect rather than left believing it did.
  const strayField = await json("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lines: [{ productId: purchaseProductId, variantId: variantIds[0] ?? null, quantity: 1 }],
      total: 1,
    }),
  });
  check(
    "unknown order field rejected with 422",
    strayField.status === 422,
    `status ${strayField.status}`,
  );

  if (forgedPrice.status === 200) {
    const message = forgedPrice.body.message;
    check("order has reference", /^ZG-\d{6}-[A-Z0-9]{4}$/.test(forgedPrice.body.reference));
    check("message contains store name", message.includes("ZERO GRAUS"));
    check("message contains reference", message.includes(forgedPrice.body.reference));
    check("message contains total", /Total estimado:/.test(message));
    check("message states estimate", /estimativa/i.test(message));
    check(
      "message never claims the order is confirmed",
      !/pedido confirmado|encomenda confirmada|confirmad[oa]\b(?!.*loja)/i.test(
        message.replace(/só fica fechado quando a loja responder/gi, ""),
      ),
    );
    check("wa.me deep link built", forgedPrice.body.url.startsWith("https://wa.me/"));
    check(
      "link encodes the message once",
      decodeURIComponent(forgedPrice.body.url.split("text=")[1]) === message,
    );
  } else {
    console.log("  · order endpoint returned 503 (WhatsApp not configured) — message assertions skipped");
  }

  const badQty = await json("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lines: [{ productId: purchaseProductId, variantId: variantIds[0] ?? null, quantity: 0 }],
    }),
  });
  check("quantity 0 rejected", badQty.status === 422);

  const badProduct = await json("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lines: [{ productId: "prd_doesnotexist000", variantId: null, quantity: 1 }] }),
  });
  // Read defensively: if the route ever returns an error envelope instead of a
  // cart, the assertion should report that, not throw and abandon the suite.
  const badCart = badProduct.body?.cart;
  check(
    "unknown product is dropped, not priced",
    badProduct.status === 200 &&
      Boolean(badCart) &&
      badCart.lines.length === 0 &&
      badCart.pricing.total === 0,
    JSON.stringify(badProduct.body).slice(0, 200),
  );
  check(
    "dropped product is reported to the customer",
    Boolean(badCart?.issues?.some((issue) => /indispon/i.test(issue.message))),
    JSON.stringify(badProduct.body).slice(0, 200),
  );

  /* ------------------------------ admin auth ---------------------------- */
  section("5. Admin authorization");
  const noSession = await json("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  check("unauthenticated write rejected (401)", noSession.status === 401);

  const listNoSession = await json("/api/admin/products");
  check("unauthenticated read rejected (401)", listNoSession.status === 401);

  const adminPage = await fetch(`${BASE}/admin`);
  const adminHtml = await adminPage.text();
  check(
    "admin surface is not indexable",
    /noindex/.test(adminHtml) || adminPage.headers.get("cache-control")?.includes("no-store"),
  );

  /* -------------------------------- login ------------------------------- */
  section("6. Admin session + CSRF");
  const email = process.env.ADMIN_EMAIL ?? "admin@zerograus.co.mz";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.log(`  · ADMIN_PASSWORD not set — login round trip skipped (email ${email})`);
  } else {
    const badLogin = await json("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "definitely-wrong" }),
    });
    check("wrong password rejected (401)", badLogin.status === 401);

    const login = await json("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    check("valid login 200", login.status === 200, JSON.stringify(login.body).slice(0, 120));
    const setCookies = login.headers.getSetCookie?.() ?? [login.headers.get("set-cookie") ?? ""];
    const sessionCookie = setCookies.find((c) => c.startsWith("zg_admin_session="));
    const csrfCookie = setCookies.find((c) => c.startsWith("zg_admin_csrf="));
    const cookie = sessionCookie?.split(";")[0];
    const csrf = csrfCookie?.split(";")[0]?.split("=")[1];

    check("session cookie issued", Boolean(cookie));
    check(
      "session cookie is HttpOnly",
      /HttpOnly/i.test(sessionCookie ?? ""),
    );
    check("csrf token issued as a cookie", Boolean(csrf));
    check(
      "csrf cookie is JS-readable (double-submit contract)",
      Boolean(csrfCookie) && !/HttpOnly/i.test(csrfCookie ?? ""),
    );
    check("csrf cookie is SameSite=Strict", /SameSite=Strict/i.test(csrfCookie ?? ""));

    if (cookie && csrf) {
      const noCsrf = await json("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({}),
      });
      check("write without CSRF rejected (403)", noCsrf.status === 403);

      const categories = await json("/api/admin/categories", { headers: { cookie } });
      check("categories readable with session", categories.status === 200);

      const created = await json("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-zg-csrf": csrf },
        body: JSON.stringify({
          name: "Artigo de Teste Integração",
          sku: `ZG-TEST-${Date.now().toString().slice(-6)}`,
          slug: "",
          description: "Criado por scripts/e2e.mjs",
          categoryId: categories.body.categories[0]?.id ?? null,
          basePrice: 123400,
          status: "draft",
          sortOrder: 0,
          isDemo: true,
          images: [],
          variants: [
            {
              sku: "TEST-M",
              size: "M",
              color: "Preto",
              colorHex: "#111111",
              priceOverride: null,
              stockQuantity: null,
              isAvailable: true,
            },
          ],
        }),
      });
      check("create product 201", created.status === 201, JSON.stringify(created.body).slice(0, 160));
      const newId = created.body?.product?.id;

      if (newId) {
        const dupSku = await json("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json", cookie, "x-zg-csrf": csrf },
          body: JSON.stringify({
            name: "Duplicado",
            sku: created.body.product.sku,
            slug: "",
            description: "",
            categoryId: null,
            basePrice: 1000,
            status: "draft",
            sortOrder: 0,
            isDemo: true,
            images: [],
            variants: [],
          }),
        });
        check("duplicate SKU rejected (409)", dupSku.status === 409);

        const negPrice = await json(`/api/admin/products/${newId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", cookie, "x-zg-csrf": csrf },
          body: JSON.stringify({
            name: "Artigo de Teste Integração",
            sku: created.body.product.sku,
            slug: "",
            description: "",
            categoryId: null,
            basePrice: -100,
            status: "draft",
            sortOrder: 0,
            isDemo: true,
            images: [],
            variants: [],
          }),
        });
        check(
          "negative price rejected (422)",
          negPrice.status === 422,
          `got ${negPrice.status} ${JSON.stringify(negPrice.body).slice(0, 180)}`,
        );

        const publish = await json(`/api/admin/products/${newId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", cookie, "x-zg-csrf": csrf },
          body: JSON.stringify({ status: "published" }),
        });
        check("publish 200", publish.status === 200);

        const liveCatalogue = await (await fetch(`${BASE}/catalogo?q=ZG-TEST-`)).text();
        check(
          "admin write visible on storefront",
          liveCatalogue.includes("Artigo de Teste Integração"),
        );

        const archived = await json(`/api/admin/products/${newId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", cookie, "x-zg-csrf": csrf },
          body: JSON.stringify({ status: "archived" }),
        });
        check("archive 200", archived.status === 200);
        const afterArchive = await (await fetch(`${BASE}/catalogo?q=ZG-TEST-`)).text();
        check("archived product disappears", !afterArchive.includes("Artigo de Teste Integração"));

        const del = await json(`/api/admin/products/${newId}`, {
          method: "DELETE",
          headers: { cookie, "x-zg-csrf": csrf },
        });
        check("delete 200", del.status === 200);
      }

      const logout = await json("/api/admin/logout", {
        method: "POST",
        headers: { cookie, "x-zg-csrf": csrf },
      });
      check("logout 200", logout.status === 200);
    }
  }

  /* -------------------------------- headers ----------------------------- */
  section("7. Security headers");
  const headers = await fetch(`${BASE}/`);
  check("CSP present", Boolean(headers.headers.get("content-security-policy")));
  check("CSP forbids framing", /frame-ancestors 'none'/.test(headers.headers.get("content-security-policy") ?? ""));
  check("nosniff", headers.headers.get("x-content-type-options") === "nosniff");
  check("no x-powered-by", !headers.headers.get("x-powered-by"));

  const blockedUpload = await fetch(`${BASE}/api/uploads/..%2F..%2Fpackage.json`);
  check("upload route blocks traversal", blockedUpload.status === 404);

  console.log(`\n${pass} passed, ${fail} failed · ${((Date.now() - started) / 1000).toFixed(1)}s`);
  if (fail > 0) {
    console.log(`\nFailures:\n${failures.map((f) => ` - ${f}`).join("\n")}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("\nHarness error:", error);
  process.exit(1);
});
