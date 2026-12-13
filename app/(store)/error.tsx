"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Client-side logging only; no stack traces are shown to the visitor.
    console.error("Storefront error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="label">Erro</p>
      <h1 className="mt-4 text-2xl tracking-[-0.02em] text-bone">Não foi possível carregar esta página</h1>
      <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-smoke">
        Ocorreu uma falha temporária. Os artigos no carrinho não foram afectados. Tente novamente.
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>Tentar novamente</Button>
        <Button variant="secondary" onClick={() => (window.location.href = "/catalogo")}>
          Ir para o catálogo
        </Button>
      </div>
      {error.digest && (
        <p className="technical mt-8 text-[0.5625rem] uppercase tracking-[0.14em] text-smoke">
          ref. {error.digest}
        </p>
      )}
    </div>
  );
}
