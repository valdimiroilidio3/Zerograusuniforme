/* ============================================================
   ZERO GRAUS — Página inicial (destaques + estatísticas)
   ============================================================ */
"use strict";

(() => {
  /* Destaques */
  const grid = document.querySelector("#destaques-grid");
  if (grid) {
    const ids = ["polo-pique", "sweat-capuz", "kit-desporto"];
    const nomesCat = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nome]));
    grid.innerHTML = ids
      .map((id, i) => {
        const p = PRODUTOS.find((x) => x.id === id);
        if (!p) return "";
        return `
        <article class="product-card" data-reveal style="--d:${i * 90}ms">
          <div class="pc-media">
            ${p.badge ? `<span class="pc-badge pc-badge--${p.badge.tom}">${p.badge.texto}</span>` : ""}
            <img src="${p.img}" alt="${p.nome}" loading="lazy" width="600" height="600"
                 onerror="this.onerror=null;this.src='assets/img/produtos/kit-desporto.jpg'">
            <a class="pc-quick" href="produto.html?id=${p.id}">Ver detalhes →</a>
          </div>
          <div class="pc-info">
            <span class="pc-cat">${nomesCat[p.cat]}</span>
            <h3 class="pc-name"><a href="produto.html?id=${p.id}">${p.nome}</a></h3>
            <p class="pc-desc">${p.desc.split(".")[0]}.</p>
            <div class="pc-foot">
              <span class="pc-price">${ZG.fmt(p.preco)}<small>/peça</small></span>
              <a class="pc-add" href="produto.html?id=${p.id}" aria-label="Ver ${p.nome}">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7 4l5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </a>
            </div>
          </div>
        </article>`;
      })
      .join("");
    grid.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  }

  /* Estatísticas */
  const stats = document.querySelector("#stats-grid");
  if (stats) {
    stats.innerHTML = STATS.map((s, i) => `
      <div data-reveal style="--d:${i * 80}ms">
        <div class="stat-num" data-counter="${s.valor}" data-suffix="${s.sufixo}">0${s.sufixo}</div>
        <div class="stat-label">${s.label}</div>
      </div>`).join("");
    stats.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
    /* Dispara os contadores (os elementos já estão visíveis ao carregar esta secção) */
    stats.querySelectorAll("[data-counter]").forEach((el) => {
      const alvo = Number(el.dataset.counter) || 0;
      const sufixo = el.dataset.suffix || "";
      const t0 = performance.now();
      const dur = 1600;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(alvo * ease) + sufixo;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
})();
