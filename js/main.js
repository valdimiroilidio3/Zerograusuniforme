/* ============================================================
   ZERO GRAUS — Núcleo do site
   Navegação, animações, carrinho de pedido, drawer, toast.
   ============================================================ */
"use strict";

document.documentElement.classList.add("js");

/* ---------- Utilitários ---------- */
const ZG = {
  q:  (sel, ctx = document) => ctx.querySelector(sel),
  qa: (sel, ctx = document) => [...ctx.querySelectorAll(sel)],
  fmt(valor) {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(valor);
  },
  esc(texto) {
    const d = document.createElement("div");
    d.textContent = String(texto);
    return d.innerHTML;
  },
  waLink(msg) {
    return `https://wa.me/${CONFIG.contactos.whatsapp}?text=${encodeURIComponent(msg)}`;
  },
};

/* ---------- Armazenamento do pedido (carrinho) ---------- */
const Pedido = {
  KEY: "zg_pedido_v1",
  ler() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },
  gravar(itens) {
    localStorage.setItem(this.KEY, JSON.stringify(itens));
    document.dispatchEvent(new CustomEvent("pedido:mudou"));
  },
  adicionar(produtoId, tamanho, qty = 1) {
    const itens = this.ler();
    const chave = `${produtoId}__${tamanho}`;
    const existente = itens.find((i) => i.chave === chave);
    if (existente) existente.qty = Math.min(99, existente.qty + qty);
    else itens.push({ chave, produtoId, tamanho, qty });
    this.gravar(itens);
  },
  atualizar(chave, qty) {
    let itens = this.ler();
    if (qty <= 0) itens = itens.filter((i) => i.chave !== chave);
    else {
      const item = itens.find((i) => i.chave === chave);
      if (item) item.qty = Math.min(99, qty);
    }
    this.gravar(itens);
  },
  limpar() { this.gravar([]); },
  total() { return this.ler().reduce((s, i) => s + i.qty, 0); },
  valor() {
    return this.ler().reduce((s, i) => {
      const p = PRODUTOS.find((x) => x.id === i.produtoId);
      return p ? s + p.preco * i.qty : s;
    }, 0);
  },
};

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const el = ZG.q("#toast");
  if (!el) return;
  ZG.q("#toast-msg").textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ---------- Header ---------- */
const header = ZG.q("#site-header");
const onScrollHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScrollHeader, { passive: true });
onScrollHeader();

/* Menu móvel */
const navToggle = ZG.q("#nav-toggle");
navToggle?.addEventListener("click", () => {
  const aberto = document.body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(aberto));
});
ZG.qa("#main-nav a").forEach((a) =>
  a.addEventListener("click", () => document.body.classList.remove("nav-open"))
);

/* Link ativo conforme a página */
(() => {
  const pagina = (location.pathname.split("/").pop() || "index.html").replace(/\.html.*$/, "");
  ZG.qa("#main-nav a").forEach((a) => {
    const destino = (a.getAttribute("href") || "").replace(/\.html.*$/, "");
    if (destino && destino === pagina) a.setAttribute("aria-current", "page");
  });
})();

/* ---------- Reveal on scroll ---------- */
(() => {
  const els = ZG.qa("[data-reveal]");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- Contadores ---------- */
(() => {
  const els = ZG.qa("[data-counter]");
  if (!els.length) return;
  const animar = (el) => {
    const alvo = Number(el.dataset.counter) || 0;
    const sufixo = el.dataset.suffix || "";
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(alvo * ease) + sufixo;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { animar(e.target); io.unobserve(e.target); }
    }),
    { threshold: 0.5 }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- Testemunhos (slider) ---------- */
(() => {
  const track = ZG.q("#testi-track");
  if (!track) return;
  const dotsBox = ZG.q("#testi-dots");

  track.innerHTML = TESTEMUNHOS.map((t, i) => `
    <figure class="testi" data-reveal style="--d:${i * 70}ms">
      <div class="stars" aria-label="5 de 5 estrelas">★★★★★</div>
      <blockquote>“${ZG.esc(t.texto)}”</blockquote>
      <figcaption class="testi-person">
        <span class="testi-avatar" style="background:${t.cor}">${t.iniciais}</span>
        <span><strong>${ZG.esc(t.nome)}</strong><small>${ZG.esc(t.cargo)}</small></span>
      </figcaption>
    </figure>`).join("");

  const slides = ZG.qa(".testi", track);
  dotsBox.innerHTML = slides
    .map((_, i) => `<button class="testi-dot" data-i="${i}" aria-label="Ir para testemunho ${i + 1}"></button>`)
    .join("");
  const dots = ZG.qa(".testi-dot", dotsBox);

  const setAtivo = () => {
    const w = slides[0].offsetWidth + 20;
    const idx = Math.round(track.scrollLeft / w);
    dots.forEach((d, i) => d.classList.toggle("active", i === Math.min(idx, slides.length - 1)));
  };
  track.addEventListener("scroll", () => requestAnimationFrame(setAtivo), { passive: true });
  dots.forEach((d) =>
    d.addEventListener("click", () => {
      const i = Number(d.dataset.i);
      track.scrollTo({ left: i * (slides[0].offsetWidth + 20), behavior: "smooth" });
    })
  );
  setAtivo();

  /* Avanço automático suave */
  let auto;
  const iniciar = () => { auto = setInterval(() => {
    const w = slides[0].offsetWidth + 20;
    const prox = track.scrollLeft + w >= track.scrollWidth - 8 ? 0 : track.scrollLeft + w;
    track.scrollTo({ left: prox, behavior: "smooth" });
  }, 5200); };
  const parar = () => clearInterval(auto);
  track.addEventListener("pointerenter", parar);
  track.addEventListener("pointerleave", iniciar);
  iniciar();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) parar();
})();

/* ---------- FAQ (acordeão) ---------- */
(() => {
  const box = ZG.q("#faq-box");
  if (!box) return;
  box.innerHTML = FAQ.map((f, i) => `
    <div class="faq-item${i === 0 ? " open" : ""}" data-reveal style="--d:${i * 50}ms">
      <button class="faq-q" aria-expanded="${i === 0}">
        ${ZG.esc(f.q)}
        <span class="fi" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </span>
      </button>
      <div class="faq-a"><div><p>${ZG.esc(f.a)}</p></div></div>
    </div>`).join("");

  ZG.qa(".faq-q", box).forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const abrir = !item.classList.contains("open");
      ZG.qa(".faq-item", box).forEach((it) => {
        it.classList.remove("open");
        ZG.q(".faq-q", it).setAttribute("aria-expanded", "false");
      });
      if (abrir) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    })
  );
})();

/* ---------- Marquee de escolas ---------- */
(() => {
  const track = ZG.q("#marquee-track");
  if (!track) return;
  const itens = ESCOLAS.map((e) => `<span>${ZG.esc(e)}</span>`).join("");
  track.innerHTML = itens;
  track.parentElement.insertAdjacentHTML("beforeend", `<div class="marquee-track" aria-hidden="true">${itens}</div>`);
})();

/* ---------- Drawer do pedido ---------- */
(() => {
  const drawer = ZG.q("#drawer");
  if (!drawer) return;
  const backdrop = ZG.q("#drawer-backdrop");
  const body = ZG.q("#drawer-body");
  const foot = ZG.q("#drawer-foot");

  function atualizarBadges() {
    const n = Pedido.total();
    ZG.qa("[data-cart-count]").forEach((b) => {
      b.textContent = n > 99 ? "99+" : n;
      b.classList.toggle("show", n > 0);
    });
  }

  function render() {
    const itens = Pedido.ler();
    atualizarBadges();
    if (!itens.length) {
      body.innerHTML = `<div class="drawer-empty"><div class="big">🧺</div><p><strong>O seu pedido está vazio.</strong><br>Explore o catálogo e adicione as peças de que precisa.</p></div>`;
      foot.hidden = true;
      return;
    }
    body.innerHTML = itens.map((i) => {
      const p = PRODUTOS.find((x) => x.id === i.produtoId);
      if (!p) return "";
      return `
      <div class="cart-item">
        <img src="${p.img}" alt="${ZG.esc(p.nome)}" loading="lazy">
        <div>
          <div class="ci-name">${ZG.esc(p.nome)}</div>
          <div class="ci-meta">Tamanho: ${ZG.esc(i.tamanho)}</div>
          <div class="ci-row">
            <span class="ci-qty">
              <button data-act="menos" data-key="${i.chave}" aria-label="Diminuir quantidade">−</button>
              <output>${i.qty}</output>
              <button data-act="mais" data-key="${i.chave}" aria-label="Aumentar quantidade">+</button>
            </span>
            <span class="ci-price">${ZG.fmt(p.preco * i.qty)}</span>
          </div>
          <button class="ci-remove" data-act="remover" data-key="${i.chave}">Remover</button>
        </div>
      </div>`;
    }).join("");
    foot.hidden = false;
    ZG.q("#drawer-total").textContent = ZG.fmt(Pedido.valor());
  }

  body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const { act, key } = btn.dataset;
    const item = Pedido.ler().find((i) => i.chave === key);
    if (!item) return;
    if (act === "mais") Pedido.atualizar(key, item.qty + 1);
    if (act === "menos") Pedido.atualizar(key, item.qty - 1);
    if (act === "remover") { Pedido.atualizar(key, 0); toast("Peça removida do pedido."); }
  });

  const abrir = () => { render(); document.body.classList.add("drawer-open"); drawer.removeAttribute("hidden"); };
  const fechar = () => document.body.classList.remove("drawer-open");

  ZG.qa("[data-open-drawer]").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.closest(".drawer")) fechar(); /* botão "Continuar a explorar" dentro do drawer */
      else abrir();
    })
  );
  ZG.q("#drawer-close")?.addEventListener("click", fechar);
  backdrop?.addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
  document.addEventListener("pedido:mudou", () => {
    atualizarBadges();
    if (document.body.classList.contains("drawer-open")) render();
  });
  render();
})();

/* ---------- Adicionar ao pedido (delegação global) ---------- */
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  e.preventDefault();
  const { add: id, tamanho } = btn.dataset;
  const produto = PRODUTOS.find((p) => p.id === id);
  if (!produto) return;
  if (tamanho === undefined || tamanho === "") {
    window.location.href = `produto.html?id=${id}`;
    toast("Escolha primeiro o tamanho.");
    return;
  }
  Pedido.adicionar(id, tamanho, 1);
  const badge = ZG.q("[data-cart-count]");
  badge?.classList.remove("pulse");
  void badge?.offsetWidth;
  badge?.classList.add("pulse");
  toast(`${produto.nome} (${tamanho}) adicionado ao pedido.`);
});

/* ---------- Voltar ao topo ---------- */
(() => {
  const btn = ZG.q("#to-top");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 640);
  }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

/* ---------- Ano no footer ---------- */
const anoEl = ZG.q("#ano");
if (anoEl) anoEl.textContent = new Date().getFullYear();

/* ---------- Newsletter ---------- */
ZG.qa("#newsletter-form").forEach((f) =>
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = f.querySelector("input");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) {
      toast("Indique um e-mail válido para subscrever.");
      inp.focus();
      return;
    }
    inp.value = "";
    toast("Subscrição registada. Obrigado! 📬");
  })
);

/* ---------- Contactos a partir da configuração ---------- */
(() => {
  const c = CONFIG.contactos;
  const map = {
    "#tel-link": ["href", `tel:${c.telefoneLink}`],
    "#wa-link": ["href", `https://wa.me/${c.whatsapp}`],
    "#mail-link": ["href", `mailto:${c.email}`],
    "#mail-fallback": ["href", `mailto:${c.email}`],
  };
  Object.entries(map).forEach(([sel, [attr, val]]) => {
    const el = ZG.q(sel);
    if (el) el.setAttribute(attr, val);
  });
  const addr = ZG.q("#addr-link");
  if (addr) addr.textContent = `${c.morada} — ${c.localidade}`;
  const hours = ZG.q("#hours-link");
  if (hours) hours.textContent = c.horario;
})();

/* ---------- WhatsApp flutuante ---------- */
ZG.q("#wa-float")?.setAttribute("href", ZG.waLink("Olá! Gostaria de saber mais sobre os uniformes escolares Zerograus."));
