import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const alt = "ZERO GRAUS UNIFORMES ESCOLARES — o uniforme da escola, em cada cor da lista";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card generated at build/request time.
 *
 * The font is read from node_modules rather than fetched: the runtime has no
 * network allowlist for font CDNs, and satori's default fallback is a serif,
 * which fights the brand's geometric sans. Geist Black is already part of the
 * type system, so the card uses the same family the UI does.
 */
async function loadFont(file: string): Promise<ArrayBuffer | null> {
  try {
    const buffer = await readFile(
      path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans", file),
    );
    return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  } catch {
    // A missing font must never break the share card: satori falls back.
    return null;
  }
}

/**
 * The hero photograph, embedded as a data URL.
 *
 * Read from public/media rather than the master so the card ships the same
 * render the site does. If the file is missing the card still renders, just
 * without photography — a broken share image is worse than a plain one.
 */
async function loadHeroPhoto(): Promise<string | null> {
  try {
    const buffer = await readFile(
      // satori decodes PNG/JPEG data URLs reliably; WebP is hit and miss, so the
      // card uses a pre-encoded 1200x630 JPEG of the hero.
      path.join(process.cwd(), "public/media/hero/hero-og.jpg"),
    );
    return `data:image/jpeg;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const hero = await loadHeroPhoto();
  const [display, text] = await Promise.all([
    loadFont("Geist-Black.ttf"),
    loadFont("Geist-Regular.ttf"),
  ]);

  // Only declare weights that actually loaded, so satori never asks for a face
  // that is not registered (which is what pulled the tagline into Black).
  const fonts = [
    display && { name: "Geist", data: display, weight: 900 as const, style: "normal" as const },
    text && { name: "Geist", data: text, weight: 400 as const, style: "normal" as const },
  ].filter((font): font is NonNullable<typeof font> => Boolean(font));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          background: "linear-gradient(135deg, #060607 0%, #16171c 62%, #0a0b0e 100%)",
          padding: 72,
          color: "#efece5",
        }}
      >
        {hero ? (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1200px",
              height: "630px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <img
              src={hero}
              alt=""
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "1200px",
                height: "630px",
                objectFit: "cover",
                objectPosition: "72% 50%",
              }}
            />
            {/* Same grade as the site: the left 40% falls to near-black so
                the headline never sits on the garment. */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "1200px",
                height: "630px",
                background:
                  "linear-gradient(90deg, #060607 0%, #060607 26%, rgba(6,6,7,0.88) 42%, rgba(6,6,7,0.35) 66%, rgba(6,6,7,0.18) 100%)",
              }}
            />
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 12, textTransform: "uppercase", opacity: 0.85 }}>
            ZERO GRAUS
          </div>
          <div style={{ fontSize: 18, letterSpacing: 5, opacity: 0.4 }}>MAPUTO / MMXXVI</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 132,
                lineHeight: 0.86,
                letterSpacing: -6,
                textTransform: "uppercase",
                fontWeight: 900,
                fontFamily: display ? "Geist" : "sans-serif",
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
                fontWeight: 900,
                fontFamily: display ? "Geist" : "sans-serif",
                // A stroke-only fill is unreliable in satori, so the second line
                // is a real colour — dimmed bone reads as the same hierarchy.
                color: "rgba(239,236,229,0.30)",
              }}
            >
              TÉCNICOS
            </div>
            <div
              style={{
                fontSize: 24,
                marginTop: 28,
                opacity: 0.62,
                letterSpacing: 1,
                // Available weights are 400 (default) and 900 (Geist Black);
                // without this the tagline inherits the heavy face.
                fontWeight: 400,
                fontFamily: fonts.length > 1 ? "Geist" : "sans-serif",
              }}
            >
              O uniforme da escola, em cada cor da lista · Pedidos por WhatsApp · Preços em MZN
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
              fontFamily: display ? "Geist" : "sans-serif",
            }}
          >
            0°
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    },
  );
}
