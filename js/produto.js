/* ============================================================
   ZERO GRAUS — Página de produto (produto.html?id=…)
   ============================================================ */
"use strict";

(() => {
  const box = document.querySelector("#pdp");
  if (!box) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const p = PRODUTOS.find((x) => x.id === id);

  if (!p) {
    box.innerHTML = `
      <div class="empty-state show" style="display:block">
        <div class="big">🔍</div>
        <h2 class="title">Peça não encontrada</h2>
        <p style="color:var(--muted);margin:12px 0 24px">O artigo que procura pode ter sido descontinuado ou o endereço está incorreto.</p>
        <a class="btn btn-primary" href="produtos.html">Ver catálogo completo</a>
      </div>`;
    document.title = "Peça não encontrada — Zerograus";
    return;
  }

  const cat = CATEGORIAS.find((c) => c.id === p.cat)?.nome || "";
  const nomesCatAll = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nome]));

  document.title = `${p.nome} — Zerograus Uniformes`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", p.desc);
  const crumb = document.querySelector("#crumb-produto");
  if (crumb) crumb.textContent = p.nome;

  box.innerHTML = `
    <div class="pdp-media" data-reveal>
      <div class="pdp-img"><img id="pdp-main" src="${p.img}" alt="${p.nome}" width="900" height="900"
        onerror="this.onerror=null;this.src='assets/img/produtos/kit-desporto.jpg'"></div>
      <div class="pdp-thumbs" id="pdp-thumbs">
        <button class="pdp-thumb active" data-src="${p.img}" aria-label="Vista principal"><img src="${p.img}" alt="" loading="lazy"></button>
        <button class="pdp-thumb" data-src="${p.img}" aria-label="Vista detalhe"><img src="${p.img}" alt="" loading="lazy" style="object-position:top"></button>
        <button class="pdp-thumb" data-src="${p.img}" aria-label="Vista tecido"><img src="${p.img}" alt="" loading="lazy" style="object-position:center;transform:scale(1.6)"></button>
        <button class="pdp-thumb" data-src="assets/img/hero.jpg" aria-label="Coleção"><img src="assets/img/hero.jpg" alt="" loading="lazy"></button>
      </div>
    </div>

    <div class="pdp-info" data-reveal style="--d:100ms">
      <span class="pc-cat">${cat}</span>
      <h1 class="pdp-title">${p.nome}</h1>
      ${p.badge ? `<div style="margin-top:12px"><span class="pc-badge pc-badge--${p.badge.tom}" style="position:static;display:inline-block">${p.badge.texto}</span></div>` : ""}
      <div class="pdp-price">
        <span class="now">${ZG.fmt(p.preco)}</span>
        ${p.precoAntigo ? `<span class="was">${ZG.fmt(p.precoAntigo)}</span>` : ""}
        <span class="iva">IVA incluído</span>
      </div>
      <p class="pdp-desc">${p.desc}</p>

      <div class="opt-group">
        <div class="opt-label"><span>Tamanho</span><span class="sel-val" id="sel-tam">—</span></div>
        <div class="size-grid" id="size-grid" role="radiogroup" aria-label="Escolher tamanho">
          ${TAMANHOS.map((t) => `<button class="size-pill" data-tam="${t}" role="radio" aria-checked="false">${t}</button>`).join("")}
        </div>
        <p class="size-hint">Não sabe o tamanho? Consulte o <a href="artigo.html?id=guia-de-tamanhos">guia de tamanhos</a> — acerte à primeira.</p>
      </div>

      <div class="buy-row">
        <span class="qty">
          <button id="q-menos" aria-label="Diminuir quantidade">−</button>
          <output id="q-val">1</output>
          <button id="q-mais" aria-label="Aumentar quantidade">+</button>
        </span>
        <button class="btn btn-primary" id="add-btn" disabled>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 3h2l2 9.5h8L16 6H5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="15.5" r="1.4" fill="currentColor"/><circle cx="13" cy="15.5" r="1.4" fill="currentColor"/></svg>
          Adicionar ao pedido
        </button>
      </div>

      <div class="pdp-perks">
        <span class="perk"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 8.5l3.5 3.5 7-7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Troca em 30 dias</span>
        <span class="perk"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 8.5l3.5 3.5 7-7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Entrega 24–48h</span>
        <span class="perk"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 8.5l3.5 3.5 7-7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Garantia de 12 meses</span>
      </div>

      <div class="spec-accordion faq" id="specs">
        ${p.detalhes.map(([k, v], i) => `
          <div class="faq-item${i === 0 ? " open" : ""}">
            <button class="faq-q" aria-expanded="${i === 0}">
              ${k}
              <span class="fi" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>
            </button>
            <div class="faq-a"><div><p>${v}</p></div></div>
          </div>`).join("")}
      </div>
    </div>`;

  /* Seleção de tamanho */
  let tamanho = "";
  const addBtn = box.querySelector("#add-btn");
  const selTam = box.querySelector("#sel-tam");
  box.querySelector("#size-grid").addEventListener("click", (e) => {
    const pill = e.target.closest(".size-pill");
    if (!pill) return;
    box.querySelectorAll(".size-pill").forEach((b) => {
      b.classList.toggle("active", b === pill);
      b.setAttribute("aria-checked", String(b === pill));
    });
    tamanho = pill.dataset.tam;
    selTam.textContent = tamanho;
    addBtn.disabled = false;
  });

  /* Quantidade */
  let qty = 1;
  const qVal = box.querySelector("#q-val");
  box.querySelector("#q-mais").addEventListener("click", () => { qty = Math.min(99, qty + 1); qVal.textContent = qty; });
  box.querySelector("#q-menos").addEventListener("click", () => { qty = Math.max(1, qty - 1); qVal.textContent = qty; });

  /* Adicionar */
  addBtn.addEventListener("click", () => {
    if (!tamanho) return;
    Pedido.adicionar(p.id, tamanho, qty);
    toast(`${qty}× ${p.nome} (${tamanho}) adicionado ao pedido.`);
  });

  /* Mini-galeria */
  box.querySelector("#pdp-thumbs").addEventListener("click", (e) => {
    const th = e.target.closest(".pdp-thumb");
    if (!th) return;
    box.querySelectorAll(".pdp-thumb").forEach((t) => t.classList.toggle("active", t === th));
    const main = box.querySelector("#pdp-main");
    main.style.transform = "";
    main.src = th.dataset.src;
    main.style.cssText = th.querySelector("img").style.cssText;
  });

  /* Acordeão das especificações */
  box.querySelectorAll("#specs .faq-q").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const abrir = !item.classList.contains("open");
      box.querySelectorAll("#specs .faq-item").forEach((it) => {
        it.classList.remove("open");
        it.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (abrir) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    })
  );

  /* Produtos relacionados */
  const relBox = document.querySelector("#relacionados");
  const rel = PRODUTOS.filter((x) => x.id !== p.id && x.cat === p.cat)
    .concat(PRODUTOS.filter((x) => x.id !== p.id && x.cat !== p.cat))
    .slice(0, 3);
  relBox.innerHTML = rel.map((r, i) => `
    <article class="product-card" data-reveal style="--d:${i * 80}ms">
      <div class="pc-media">
        <img src="${r.img}" alt="${r.nome}" loading="lazy" width="600" height="600">
        <a class="pc-quick" href="produto.html?id=${r.id}">Ver detalhes →</a>
      </div>
      <div class="pc-info">
        <span class="pc-cat">${nomesCatAll[r.cat]}</span>
        <h3 class="pc-name"><a href="produto.html?id=${r.id}">${r.nome}</a></h3>
        <div class="pc-foot">
          <span class="pc-price">${ZG.fmt(r.preco)}</span>
          <a class="pc-add" href="produto.html?id=${r.id}" aria-label="Ver ${r.nome}">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7 4l5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
        </div>
      </div>
    </article>`).join("");
  relBox.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
})();
