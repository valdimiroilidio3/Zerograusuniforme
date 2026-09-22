/* ============================================================
   ZERO GRAUS — Blog (blog.html) e Artigo (artigo.html?id=…)
   ============================================================ */
"use strict";

/* ---------- Listagem ---------- */
(() => {
  const grid = document.querySelector("#blog-grid");
  if (!grid) return;

  const [destaque, ...resto] = ARTIGOS;

  grid.innerHTML = `
    <article class="post-card" data-reveal style="grid-column:1/-1">
      <div class="post-media" style="aspect-ratio:21/8">
        <img src="${destaque.img}" alt="${destaque.titulo}" loading="lazy">
        <span class="post-tag">${destaque.tag}</span>
      </div>
      <div class="post-body" style="padding:clamp(22px,3vw,36px)">
        <h2 class="post-title" style="font-size:clamp(1.5rem,2.6vw,2.1rem)">
          <a href="artigo.html?id=${destaque.id}">${destaque.titulo}</a>
        </h2>
        <p class="post-excerpt" style="font-size:1.05rem;max-width:52em">${destaque.excerpt}</p>
        <div class="post-meta"><span>${destaque.data}</span><span>·</span><span>${destaque.leitura} de leitura</span>
          <span style="flex:1"></span><a class="link-arrow" href="artigo.html?id=${destaque.id}">Ler artigo <span class="arr">→</span></a>
        </div>
      </div>
    </article>
    ${resto.map((a, i) => `
    <article class="post-card" data-reveal style="--d:${i * 90}ms">
      <div class="post-media">
        <img src="${a.img}" alt="${a.titulo}" loading="lazy">
        <span class="post-tag">${a.tag}</span>
      </div>
      <div class="post-body">
        <h2 class="post-title"><a href="artigo.html?id=${a.id}">${a.titulo}</a></h2>
        <p class="post-excerpt">${a.excerpt}</p>
        <div class="post-meta"><span>${a.data}</span><span>·</span><span>${a.leitura}</span></div>
      </div>
    </article>`).join("")}`;

  grid.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
})();

/* ---------- Artigo individual ---------- */
(() => {
  const box = document.querySelector("#artigo-box");
  if (!box) return;

  const id = new URLSearchParams(location.search).get("id");
  const a = ARTIGOS.find((x) => x.id === id);

  if (!a) {
    box.innerHTML = `
      <div class="empty-state show" style="display:block;text-align:center;padding:60px 0">
        <div class="big">📰</div>
        <h2 class="title">Artigo não encontrado</h2>
        <p style="color:var(--muted);margin:12px 0 24px">Pode ter sido removido ou o endereço está incorreto.</p>
        <a class="btn btn-primary" href="blog.html">Voltar ao blog</a>
      </div>`;
    return;
  }

  document.title = `${a.titulo} — Blog Zerograus`;

  box.innerHTML = `
    <div class="crumbs">
      <a href="index.html">Início</a><span class="sep">/</span>
      <a href="blog.html">Blog</a><span class="sep">/</span>
      <span>${a.tag}</span>
    </div>
    <span class="eyebrow">${a.tag}</span>
    <h1 class="display-2" style="margin-top:6px">${a.titulo}</h1>
    <div class="post-meta" style="font-size:.95rem;margin:18px 0 34px">
      <span>${a.data}</span><span>·</span><span>${a.leitura} de leitura</span>
      <span style="flex:1"></span>
      <button id="copy-link" class="chip" style="border-width:1px">🔗 Copiar ligação</button>
    </div>
    <div class="article">${a.corpo}</div>
    <div style="margin-top:56px;padding:36px;background:#fff;border:1px solid var(--line);border-radius:var(--r-lg);display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between">
      <div>
        <h3 style="font-size:1.2rem">Pronto para o novo uniforme?</h3>
        <p style="color:var(--muted);margin-top:4px">Peça orçamento em 2 minutos — respondemos no mesmo dia.</p>
      </div>
      <a class="btn btn-primary" href="orcamento.html">Pedir orçamento</a>
    </div>`;

  document.querySelector("#copy-link")?.addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText(location.href);
      e.target.textContent = "✓ Ligação copiada";
      setTimeout(() => { e.target.textContent = "🔗 Copiar ligação"; }, 2400);
    } catch { /* clipboard indisponível */ }
  });

  /* Outros artigos */
  const relBox = document.querySelector("#outros-artigos");
  const outros = ARTIGOS.filter((x) => x.id !== a.id).slice(0, 2);
  if (outros.length && relBox) {
    relBox.hidden = false;
    relBox.innerHTML = `<h2 class="title" style="text-align:center;margin-bottom:36px">Continue a ler</h2>
      <div class="card-grid">${outros.map((o) => `
        <article class="post-card">
          <div class="post-media"><img src="${o.img}" alt="" loading="lazy"><span class="post-tag">${o.tag}</span></div>
          <div class="post-body">
            <h3 class="post-title"><a href="artigo.html?id=${o.id}">${o.titulo}</a></h3>
            <div class="post-meta"><span>${o.data}</span><span>·</span><span>${o.leitura}</span></div>
          </div>
        </article>`).join("")}</div>`;
  }
})();
