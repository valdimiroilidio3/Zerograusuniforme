/* ============================================================
   ZERO GRAUS — Catálogo (produtos.html)
   ============================================================ */
"use strict";

(() => {
  const grid = document.querySelector("#grid-produtos");
  if (!grid) return;

  const chipsBox = document.querySelector("#chips");
  const searchInput = document.querySelector("#search");
  const sortSelect = document.querySelector("#sort");
  const countEl = document.querySelector("#results-count");
  const emptyEl = document.querySelector("#empty-state");

  const nomesCat = { todos: "Todos", ...Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nome])) };
  let filtro = "todos";
  let pesquisa = "";
  let ordem = "destaque";

  /* Filtros */
  chipsBox.innerHTML =
    `<button class="chip active" data-cat="todos">Todos</button>` +
    CATEGORIAS.map((c) => `<button class="chip" data-cat="${c.id}">${c.nome}</button>`).join("");

  chipsBox.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    filtro = chip.dataset.cat;
    chipsBox.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
    render();
  });

  let deb;
  searchInput.addEventListener("input", () => {
    clearTimeout(deb);
    deb = setTimeout(() => { pesquisa = searchInput.value.trim().toLowerCase(); render(); }, 180);
  });
  sortSelect.addEventListener("change", () => { ordem = sortSelect.value; render(); });

  function listar() {
    let lista = PRODUTOS.filter((p) => {
      const naCat = filtro === "todos" || p.cat === filtro;
      const texto = (p.nome + " " + p.desc + " " + nomesCat[p.cat]).toLowerCase();
      return naCat && (!pesquisa || texto.includes(pesquisa));
    });
    if (ordem === "preco-asc") lista = [...lista].sort((a, b) => a.preco - b.preco);
    if (ordem === "preco-desc") lista = [...lista].sort((a, b) => b.preco - a.preco);
    if (ordem === "nome") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
    return lista;
  }

  function card(p, i) {
    const cat = nomesCat[p.cat] || "";
    const badge = p.badge ? `<span class="pc-badge pc-badge--${p.badge.tom}">${p.badge.texto}</span>` : "";
    return `
    <article class="product-card" data-reveal style="--d:${(i % 3) * 80}ms">
      <div class="pc-media">
        ${badge}
        <img src="${p.img}" alt="${p.nome}" loading="lazy" width="600" height="600"
             onerror="this.onerror=null;this.src='assets/img/produtos/kit-desporto.jpg'">
        <a class="pc-quick" href="produto.html?id=${p.id}">Ver detalhes →</a>
      </div>
      <div class="pc-info">
        <span class="pc-cat">${cat}</span>
        <h3 class="pc-name"><a href="produto.html?id=${p.id}">${p.nome}</a></h3>
        <p class="pc-desc">${p.desc.split(".")[0]}.</p>
        <div class="pc-foot">
          <span class="pc-price">${ZG.fmt(p.preco)}<small>/peça</small></span>
          <button class="pc-add" data-add="${p.id}" data-tamanho="" aria-label="Escolher tamanho de ${p.nome}">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2v14M2 9h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const lista = listar();
    countEl.textContent = `${lista.length} ${lista.length === 1 ? "artigo" : "artigos"}`;
    grid.innerHTML = lista.map(card).join("");
    emptyEl.classList.toggle("show", !lista.length);
    /* Observa os novos cartões para a animação de entrada */
    grid.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  }

  render();
})();
