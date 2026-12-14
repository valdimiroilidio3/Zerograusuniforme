"use client";

import { useState } from "react";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/marks";

/**
 * Team-enquiry form.
 *
 * There is no mail server in this deployment, so the form does NOT pretend to
 * "send" anything. It composes a WhatsApp message (or a mailto fallback) that
 * the visitor sends from their own app. This keeps the promise on screen
 * truthful and avoids a silent failure path.
 */
export function ContactForm({
  whatsapp,
  storeEmail,
}: {
  whatsapp: string | null;
  storeEmail: string;
}) {
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const compose = () => {
    const lines = [
      "Olá! Gostaria de falar sobre uma encomenda para a escola.",
      name ? `Nome: ${name}` : null,
      organisation ? `Organização: ${organisation}` : null,
      quantity ? `Quantidade estimada: ${quantity}` : null,
      message ? `Detalhes: ${message}` : null,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const handleWhatsApp = () => {
    if (message.trim().length < 10) {
      setError("Descreva brevemente o pedido (mínimo 10 caracteres) para a loja poder responder.");
      return;
    }
    setError(null);
    if (!whatsapp) return;
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(compose())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleEmail = () => {
    if (message.trim().length < 10) {
      setError("Descreva brevemente o pedido (mínimo 10 caracteres).");
      return;
    }
    setError(null);
    const subject = encodeURIComponent("Encomenda para escola — ZERO GRAUS");
    const body = encodeURIComponent(compose());
    window.location.href = `mailto:${storeEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="rounded-sm border border-bone/12 bg-carbon p-6 sm:p-8">
      <h2 className="text-xl tracking-[-0.02em] text-bone">Encomenda para escola</h2>
      <p className="mt-2 text-sm leading-relaxed text-smoke">
        Preencha os campos. Ao continuar, a mensagem é preparada — o envio é feito por si, no
        WhatsApp ou no email.
      </p>

      <div className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome" htmlFor="contact-name">
            <TextInput
              id="contact-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              autoComplete="name"
            />
          </Field>
          <Field label="Organização" htmlFor="contact-org">
            <TextInput
              id="contact-org"
              value={organisation}
              onChange={(event) => setOrganisation(event.target.value)}
              maxLength={80}
              autoComplete="organization"
            />
          </Field>
        </div>

        <Field label="Quantidade estimada" htmlFor="contact-quantity" hint="Número de peças ou de colaboradores.">
          <TextInput
            id="contact-quantity"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            maxLength={40}
            placeholder="Ex.: 24 polos + 24 calças"
          />
        </Field>

        <Field
          label="Detalhes do pedido"
          htmlFor="contact-message"
          required
          error={error ?? undefined}
          hint="Referências preferidas, cores, prazos e local de entrega."
        >
          <TextArea
            id="contact-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={600}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "contact-message-error" : "contact-message-hint"}
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {whatsapp ? (
          <Button type="button" onClick={handleWhatsApp} size="md">
            <WhatsAppIcon />
            Preparar no WhatsApp
          </Button>
        ) : (
          <Button type="button" disabled size="md">
            <WhatsAppIcon />
            WhatsApp não configurado
          </Button>
        )}
        {storeEmail && (
          <Button type="button" variant="secondary" onClick={handleEmail} size="md">
            Preparar email
          </Button>
        )}
      </div>

      <p className="mt-4 text-[0.6875rem] leading-relaxed text-smoke">
        Este formulário não envia dados para um servidor. Nada é registado até enviar a mensagem na
        sua aplicação.
      </p>
    </div>
  );
}
