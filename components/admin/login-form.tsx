"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";

export function AdminLogin({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? "Não foi possível iniciar sessão.");
        return;
      }
      // The session cookie is HttpOnly; refreshing lets the server render the
      // dashboard. No token is stored in JS memory beyond this request.
      router.refresh();
    } catch {
      setError("Falha de rede. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Email" htmlFor="admin-email" required>
        <TextInput
          id="admin-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
          disabled={disabled || pending}
          placeholder="nome@zerograus.co.mz"
        />
      </Field>

      <Field label="Palavra-passe" htmlFor="admin-password" required>
        <TextInput
          id="admin-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
          disabled={disabled || pending}
        />
      </Field>

      {error && (
        <p role="alert" className="border border-[#ff6b45]/30 bg-[#ff6b45]/[0.07] px-3 py-2 text-xs text-[#ff6b45]">
          {error}
        </p>
      )}

      <Button type="submit" block size="md" disabled={disabled || pending}>
        {pending ? "A validar…" : "Entrar"}
      </Button>
    </form>
  );
}
