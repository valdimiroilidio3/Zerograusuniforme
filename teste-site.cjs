/* Teste de runtime: carrega cada página em jsdom com scripts reais */
const { JSDOM, VirtualConsole } = require("jsdom");
const path = require("path");

const pages = ["index.html", "produtos.html", "produto.html?id=polo-pique", "produto.html?id=inexistente", "sobre.html", "blog.html", "artigo.html?id=guia-de-tamanhos", "artigo.html?id=inexistente", "contacto.html", "orcamento.html", "404.html"];
let falhas = 0;

(async () => {
  for (const page of pages) {
    const erros = [];
    const vc = new VirtualConsole();
    vc.on("jsdomError", (e) => {
      const s = String(e && e.message ? e.message : e);
      if (/resource loading|css parsing|Could not load|Uncaught \[?Error.*fetch|fonts/i.test(s)) return;
      erros.push(s.split("\n")[0]);
    });
    vc.on("error", (m) => erros.push(String(m).split("\n")[0]));

    const [ficheiro, query] = page.split("?");
    const dom = await JSDOM.fromFile(path.resolve(__dirname, ficheiro), {
      runScripts: "dangerously",
      resources: "usable",
      virtualConsole: vc,
      url: `file://${path.resolve(__dirname, ficheiro)}${query ? "?" + query : ""}`,
      beforeParse(window) {
        window.IntersectionObserver = class {
          constructor(cb) { this.cb = cb; }
          observe(el) { this.cb([{ isIntersecting: true, target: el }], this); }
          unobserve() {} disconnect() {}
        };
        window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
        window.scrollTo = () => {}; window.requestAnimationFrame = (cb) => setTimeout(() => cb(window.performance.now()), 16);
        window.open = () => null;
        const __store = new Map();
        Object.defineProperty(window, "localStorage", { value: {
          getItem: (k) => (__store.has(k) ? __store.get(k) : null),
          setItem: (k, v) => __store.set(k, String(v)),
          removeItem: (k) => __store.delete(k),
          clear: () => __store.clear(),
        }});
      },
    });

    await new Promise((r) => setTimeout(r, 400));
    const doc = dom.window.document;
    const checks = [];
    if (erros.length) checks.push(`erros: ${erros.slice(0, 3).join(" | ")}`);
    if (!doc.querySelector("footer.site-footer") && page !== "404.html") checks.push("sem footer");
    if (!doc.querySelector("header.site-header") && page !== "404.html") checks.push("sem header");

    if (page === "index.html") {
      if (doc.querySelectorAll("#destaques-grid .product-card").length !== 3) checks.push("destaques: " + doc.querySelectorAll("#destaques-grid .product-card").length);
      if (!doc.querySelector("#marquee-track span")) checks.push("marquee vazio");
      if (doc.querySelectorAll("#testi-track .testi").length !== 4) checks.push("testemunhos: " + doc.querySelectorAll("#testi-track .testi").length);
      if (doc.querySelectorAll("#stats-grid [data-counter]").length !== 4) checks.push("stats vazias");
    }
    if (page === "produtos.html") {
      const n = doc.querySelectorAll("#grid-produtos .product-card").length;
      if (n < 10) checks.push(`catálogo: ${n}`);
      if (doc.querySelectorAll("#chips .chip").length < 4) checks.push("chips: " + doc.querySelectorAll("#chips .chip").length);
    }
    if (page === "produto.html") {
      if (!doc.querySelector(".pdp-title")) checks.push("produto não renderizado");
      if (doc.querySelectorAll("#size-grid .size-pill").length < 7) checks.push("tamanhos: " + doc.querySelectorAll("#size-grid .size-pill").length);
      if (doc.querySelectorAll("#relacionados .product-card").length < 3) checks.push("relacionados: " + doc.querySelectorAll("#relacionados .product-card").length);
      if (!doc.querySelector("#crumb-produto").textContent.trim()) checks.push("breadcrumb vazio");
    }
    if (page === "blog.html") {
      if (doc.querySelectorAll("#blog-grid .post-card").length !== 3) checks.push("blog: " + doc.querySelectorAll("#blog-grid .post-card").length);
    }
    if (page === "artigo.html") {
      if (!doc.querySelector(".article h1")) checks.push("artigo não renderizado");
      if (!doc.querySelector("#outros-artigos .post-card")) checks.push("artigos relacionados: 0");
    }
    if (page === "contacto.html") {
      if (doc.querySelectorAll("#faq-box .faq-item").length !== 6) checks.push("faq: " + doc.querySelectorAll("#faq-box .faq-item").length);
      if (!doc.querySelector("#tel-link").getAttribute("href").startsWith("tel:")) checks.push("tel-link sem href");
      if (!doc.querySelector("#wa-float").getAttribute("href").startsWith("https://wa.me")) checks.push("wa-float sem href");
    }
    if (page === "orcamento.html") {
      if (!doc.querySelector("#passo-1.active")) checks.push("passos não inicializados");
      if (!doc.querySelector("#orcamento-lista .order-empty") && !doc.querySelector("#orcamento-lista .order-item")) checks.push("lista de pedido vazia");
    }

    if (checks.length) { falhas++; console.log(`✗ ${page}: ${checks.join("; ")}`); }
    else console.log(`✓ ${page}`);
    dom.window.close();
  }

  /* ---- Teste funcional do carrinho + fluxo de produto ---- */
  const vc2 = new VirtualConsole();
  vc2.on("jsdomError", () => {});
  const dom = await JSDOM.fromFile(path.resolve(__dirname, "produto.html"), {
    runScripts: "dangerously", resources: "usable", virtualConsole: vc2,
    url: `file://${path.resolve(__dirname, "produto.html")}?id=polo-pique`,
    beforeParse(window) {
      window.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ isIntersecting: true, target: el }], this); } unobserve() {} disconnect() {} };
      window.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      window.scrollTo = () => {}; window.requestAnimationFrame = (cb) => setTimeout(() => cb(window.performance.now()), 16);
      window.confirm = () => true;
      const __store = new Map();
      Object.defineProperty(window, "localStorage", { value: {
        getItem: (k) => (__store.has(k) ? __store.get(k) : null),
        setItem: (k, v) => __store.set(k, String(v)),
        removeItem: (k) => __store.delete(k),
        clear: () => __store.clear(),
      }});

    },
  });
  await new Promise((r) => setTimeout(r, 400));
  const w = dom.window, d = w.document;
  try {
    // escolhe tamanho e adiciona 2 unidades
    d.querySelector('.size-pill[data-tam="8 anos"]').click();
    d.querySelector("#q-mais").click();
    d.querySelector("#add-btn").click();
    await new Promise((r) => setTimeout(r, 100));
    const guardados = JSON.parse(w.localStorage.getItem("zg_pedido_v1"));
    const badge = d.querySelector("[data-cart-count]");
    const ok1 = guardados?.length === 1 && guardados[0].qty === 2 && guardados[0].tamanho === "8 anos";
    const ok2 = badge.textContent === "2" && badge.classList.contains("show");
    console.log(ok1 && ok2 ? "✓ fluxo carrinho: adicionar por tamanho/quantidade + badge" : `✗ fluxo carrinho (${JSON.stringify(guardados)} / badge=${badge.textContent})`);
    if (!(ok1 && ok2)) falhas++;

    // abrir drawer
    d.querySelector(".cart-btn").click();
    await new Promise((r) => setTimeout(r, 50));
    const ok3 = d.body.classList.contains("drawer-open") && d.querySelector("#drawer-body .cart-item");
    console.log(ok3 ? "✓ drawer: abre e lista o item" : "✗ drawer não lista item");
    if (!ok3) falhas++;

    // remover item
    d.querySelector('.ci-remove[data-act="remover"]').click();
    await new Promise((r) => setTimeout(r, 50));
    const ok4 = d.querySelector("#drawer-body .drawer-empty");
    console.log(ok4 ? "✓ drawer: remove item e mostra vazio" : "✗ remoção falhou");
    if (!ok4) falhas++;
  } catch (e) {
    console.log("✗ exceção no fluxo: " + e.message);
    falhas++;
  }
  dom.window.close();

  console.log(falhas === 0 ? "\n✅ TODOS OS TESTES PASSARAM" : `\n❌ ${falhas} problema(s).`);
  process.exit(falhas ? 1 : 0);
})();
