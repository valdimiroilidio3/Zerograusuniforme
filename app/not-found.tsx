import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="pt-MZ">
      <body
        style={{
          background: "#060607",
          color: "#efece5",
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100dvh",
          margin: 0,
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div>
          <p style={{ letterSpacing: "0.2em", fontSize: 11, textTransform: "uppercase", opacity: 0.5 }}>
            ZERO GRAUS
          </p>
          <h1 style={{ fontSize: "clamp(2rem,8vw,4rem)", margin: "1rem 0 0.5rem", letterSpacing: "-0.03em" }}>
            Página não encontrada
          </h1>
          <p style={{ opacity: 0.65, fontSize: 14, maxWidth: "40ch", margin: "0 auto" }}>
            O endereço não existe ou foi alterado.
          </p>
          <Link
            href="/"
            style={{
              display: "inline-block",
              marginTop: "2rem",
              background: "#efece5",
              color: "#060607",
              padding: "0.75rem 1.5rem",
              textDecoration: "none",
              fontSize: 14,
            }}
          >
            Voltar ao início
          </Link>
        </div>
      </body>
    </html>
  );
}
