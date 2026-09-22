/* ============================================================
   ZERO GRAUS — Orçamento (orcamento.html)
   Passo 1: pedido · Passo 2: dados · Passo 3: confirmação
   ============================================================ */
"use strict";

(() => {
  const root = document.querySelector("#orcamento-app");
  if (!root) return;

  let passo = 1;
  let qtyEdits = {}; // chave -> qty editada neste painel

  const panels = {
    1: document.querySelector("#passo-1"),
    2: document.querySelector("#passo-2"),
    3: document.querySelector("#passo-3"),
  };
  const stepEls = { 1: document.querySelector("#step-1"), 2: document.querySelector("#step-2"), 3: document.querySelector("#step-3") };

  function marcarPassos() {
    Object.entries(stepEls).forEach(([n, el]) => {
      el.classList.toggle("active", Number(n) === passo);
      el.classList.toggle("done", Number(n) < passo);
    });
    Object.entries(panels).forEach(([n, el]) => el.classList.toggle("active", Number(n) === passo));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Passo 1: revisão do pedido ---------- */
  const lista = document.querySelector("#orcamento-lista");

  function renderPedido() {
    const itens = Pedido.ler();
    if (!itens.length) {
      lista.innerHTML = `
        <div class="order-empty">
          <div style="font-size:2.4rem;margin-bottom:10px">🧺</div>
          <p><strong>O pedido está vazio.</strong><br>Adicione peças do catálogo para as incluir no orçamento.</p>
          <a class="btn btn-primary" style="margin-top:18px" href="produtos.html">Explorar catálogo</a>
        </div>`;
      document.querySelector("#passo-1 .btn-next").disabled = true;
      return;
    }
    document.querySelector("#passo-1 .btn-next").disabled = false;
    lista.innerHTML = itens.map((i) => {
      const p = PRODUTOS.find((x) => x.id === i.produtoId);
      if (!p) return "";
      const qty = qtyEdits[i.chave] ?? i.qty;
      return `
      <div class="order-item">
        <img src="${p.img}" alt="">
        <div class="oi-info">
          <div class="oi-name">${p.nome}</div>
          <div class="oi-meta">Tamanho ${i.tamanho} · ${ZG.fmt(p.preco)}/peça</div>
        </div>
        <span class="ci-qty">
          <button data-act="menos" data-key="${i.chave}" aria-label="Diminuir">−</button>
          <output>${qty}</output>
          <button data-act="mais" data-key="${i.chave}" aria-label="Aumentar">+</button>
        </span>
        <span class="oi-price">${ZG.fmt(p.preco * qty)}</span>
      </div>`;
    }).join("");
    document.querySelector("#total-val").textContent = ZG.fmt(valorTotal());
  }

  function valorTotal() {
    return Pedido.ler().reduce((s, i) => {
      const p = PRODUTOS.find((x) => x.id === i.produtoId);
      return p ? s + p.preco * (qtyEdits[i.chave] ?? i.qty) : s;
    }, 0);
  }

  lista.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const item = Pedido.ler().find((i) => i.chave === btn.dataset.key);
    if (!item) return;
    const atual = qtyEdits[item.chave] ?? item.qty;
    if (btn.dataset.act === "mais") qtyEdits[item.chave] = Math.min(99, atual + 1);
    if (btn.dataset.act === "menos") qtyEdits[item.chave] = Math.max(1, atual - 1);
    renderPedido();
  });

  document.querySelector("#btn-passo-2").addEventListener("click", () => { passo = 2; marcarPassos(); });

  /* ---------- Passo 2: dados ---------- */
  document.querySelector("#btn-voltar-1").addEventListener("click", () => { passo = 1; marcarPassos(); });

  const form = document.querySelector("#form-orcamento");

  const validar = () => {
    let ok = true;
    form.querySelectorAll(".field[required] input, .field[required] select").forEach((inp) => {
      const campo = inp.closest(".field");
      const vazio = !inp.value.trim();
      const emailRuim = inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
      const telRuim = inp.type === "tel" && inp.value.trim() && inp.value.replace(/\D/g, "").length < 9;
      const ruim = vazio || emailRuim || telRuim;
      campo.classList.toggle("invalid", ruim);
      if (ruim) ok = false;
    });
    return ok;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar()) {
      form.querySelector(".field.invalid input, .field.invalid select")?.focus();
      return;
    }

    /* Monta a mensagem do orçamento */
    const d = new FormData(form);
    const linhas = Pedido.ler().map((i) => {
      const p = PRODUTOS.find((x) => x.id === i.produtoId);
      const qty = qtyEdits[i.chave] ?? i.qty;
      return `• ${qty}× ${p.nome} (T: ${i.tamanho}) — ${ZG.fmt(p.preco * qty)}`;
    }).join("\n");

    const msg =
      `Olá! Gostaria de pedir um orçamento.\n\n` +
      `👤 ${d.get("nome")}\n` +
      `📧 ${d.get("email")}\n` +
      `📞 ${d.get("telefone") || "—"}\n` +
      `🏫 ${d.get("escola") || "—"} (${d.get("ano") || "—"})\n\n` +
      `PEDIDO:\n${linhas}\n\n` +
      `Estimativa: ${ZG.fmt(valorTotal())}\n` +
      `${d.get("notas") ? `Notas: ${d.get("notas")}\n` : ""}\n` +
      `Forma de contacto preferida: ${d.get("preferencia")}`;

    document.querySelector("#wa-btn").href = ZG.waLink(msg);
    document.querySelector("#mail-btn").href =
      `mailto:${CONFIG.contactos.email}?subject=${encodeURIComponent("Pedido de orçamento — " + d.get("nome"))}&body=${encodeURIComponent(msg.replace(/\n/g, "\r\n"))}`;

    const resumo = document.querySelector("#resumo-msg");
    resumo.textContent = `Pedido de ${Pedido.total()} peças · ${ZG.fmt(valorTotal())} — pronto a enviar para ${CONFIG.contactos.email} ou WhatsApp.`;

    passo = 3;
    marcarPassos();
  });

  document.querySelector("#btn-voltar-2")?.addEventListener("click", () => { passo = 2; marcarPassos(); });
  document.querySelector("#novo-pedido").addEventListener("click", () => {
    Pedido.limpar();
    qtyEdits = {};
    form.reset();
    passo = 1;
    marcarPassos();
    renderPedido();
    toast("Pedido reiniciado. Bom ano letivo! 🎒");
  });

  document.addEventListener("pedido:mudou", () => { if (passo === 1) renderPedido(); });
  renderPedido();
  marcarPassos();
})();
