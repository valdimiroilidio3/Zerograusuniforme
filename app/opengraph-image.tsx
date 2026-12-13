import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "ZERO GRAUS UNIFORMES — Designed to stand apart";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card generated at build/request time. No external font is fetched
 * (the network allowlist forbids it), so this uses the system stack with heavy
 * weight and wide tracking to keep the brand's technical tone.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #060607 0%, #16171c 62%, #0a0b0e 100%)",
          padding: 72,
          color: "#efece5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 26, letterSpacing: 12, textTransform: "uppercase", opacity: 0.85 }}>
            ZERO GRAUS
          </div>
          <div style={{ fontSize: 18, letterSpacing: 5, opacity: 0.4 }}>MAPUTO / MMXXVI</div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 132,
                lineHeight: 0.86,
                letterSpacing: -6,
                textTransform: "uppercase",
                fontWeight: 800,
              }}
            >
              UNIFORMES
            </div>
            <div
              style={{
                fontSize: 132,
                lineHeight: 0.86,
                letterSpacing: -6,
                textTransform: "uppercase",
                fontWeight: 800,
                color: "transparent",
                WebkitTextStroke: "2px rgba(239,236,229,0.45)",
              }}
            >
              TÉCNICOS
            </div>
            <div style={{ fontSize: 24, marginTop: 28, opacity: 0.62, letterSpacing: 1 }}>
              Designed to stand apart. · Pedidos por WhatsApp · Preços em MZN
            </div>
          </div>

          <div
            style={{
              width: 190,
              height: 190,
              borderRadius: 999,
              border: "3px solid rgba(169,216,255,0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 74,
              letterSpacing: -2,
              color: "#a9d8ff",
            }}
          >
            0°
          </div>
        </div>
      </div>
    ),
    size,
  );
}
