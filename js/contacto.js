/* ============================================================
   ZERO GRAUS — Contacto (contacto.html)
   ============================================================ */
"use strict";

(() => {
  const form = document.querySelector("#form-contacto");
  if (!form) return;

  const validar = () => {
    let ok = true;
    form.querySelectorAll(".field[required] input, .field[required] textarea").forEach((inp) => {
      const campo = inp.closest(".field");
      const vazio = !inp.value.trim();
      const emailRuim = inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
      const ruim = vazio || emailRuim;
      campo.classList.toggle("invalid", ruim);
      if (ruim) ok = false;
    });
    return ok;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar()) {
      form.querySelector(".field.invalid input, .field.invalid textarea")?.focus();
      return;
    }
    const d = new FormData(form);
    const msg =
      `Olá! Nova mensagem pelo site.\n\n` +
      `👤 ${d.get("nome")}\n` +
      `📧 ${d.get("email")}\n` +
      `${d.get("telefone") ? `📞 ${d.get("telefone")}\n` : ""}` +
      `📌 Assunto: ${d.get("assunto")}\n\n` +
      `${d.get("mensagem")}`;

    /* Envia por WhatsApp e oferece e-mail */
    window.open(ZG.waLink(msg), "_blank", "noopener");
    const mail = document.querySelector("#mail-fallback");
    mail.href = `mailto:${CONFIG.contactos.email}?subject=${encodeURIComponent("Contacto pelo site — " + d.get("assunto"))}&body=${encodeURIComponent(msg.replace(/\n/g, "\r\n"))}`;
    const box = document.querySelector("#contacto-sucesso");
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    form.reset();
    toast("Mensagem pronta a enviar. Obrigado!");
  });

  form.querySelectorAll("input, textarea, select").forEach((inp) =>
    inp.addEventListener("input", () => inp.closest(".field").classList.remove("invalid"))
  );
})();
