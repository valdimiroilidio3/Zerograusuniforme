import sharp from "sharp";

/**
 * ZERO GRAUS® — DEMO ASSET GENERATOR
 * ==================================
 * Produces ORIGINAL "technical flats": the line drawings a uniform maker uses
 * on a spec sheet before a garment exists. They are generated from numeric
 * measurements, contain no third-party imagery, and cannot be mistaken for
 * photography of a real article.
 *
 * This is a deliberate choice: the brief forbids presenting conceptual or
 * generated imagery as if it depicted real stock. A tech flat is honest — it
 * says "this article exists in the catalogue, its photography is pending".
 *
 * Every plate is deterministic for a given slug, so re-seeding is idempotent.
 */

const W = 1200;
const H = 1500;
const CX = W / 2;

/* ------------------------------ geometry -------------------------------- */

const n = (v) => Math.round(v * 10) / 10;

/** Escapes user/content strings before they enter the SVG document. */
const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/**
 * Body silhouette: shoulders → side seams → hem. Closed, symmetric.
 * `halfTop` is half the chest width; `halfHem` half the hem width.
 */
function body({ shoulderY, hemY, halfTop, halfHem, neckDrop, neckHalf }) {
  const shoulderTip = shoulderY + 22; // where the armhole begins
  return `M ${n(CX - neckHalf)} ${n(shoulderY)}
          C ${n(CX - neckHalf - 16)} ${n(shoulderY - 22)} ${n(CX - halfTop + 18)} ${n(shoulderY - 24)} ${n(CX - halfTop)} ${n(shoulderTip)}
          L ${n(CX - halfHem)} ${n(hemY - 16)}
          Q ${CX} ${n(hemY + 10)} ${n(CX + halfHem)} ${n(hemY - 16)}
          L ${n(CX + halfTop)} ${n(shoulderTip)}
          C ${n(CX + halfTop - 18)} ${n(shoulderY - 24)} ${n(CX + neckHalf + 16)} ${n(shoulderY - 22)} ${n(CX + neckHalf)} ${n(shoulderY)}
          C ${n(CX + neckHalf - 30)} ${n(shoulderY + neckDrop)} ${n(CX - neckHalf + 30)} ${n(shoulderY + neckDrop)} ${n(CX - neckHalf)} ${n(shoulderY)} Z`;
}

/**
 * Sleeve drawn as a tapered band anchored inside the armhole.
 *
 * The sleeve is NARROW at the shoulder and widens toward the cuff (a garment
 * hangs from the shoulder seam), then ends in a cuff that runs roughly
 * perpendicular to the arm. Corners are explicit so every proportion stays
 * predictable — the requirement for a technical flat.
 */
function sleeve({ shoulderY, halfTop, length, flare = 26, cuffW = 88 }) {
  const ox = CX - halfTop;             // shoulder tip
  const P1 = { x: ox - 2, y: shoulderY + 18 };          // outer shoulder
  const P2 = { x: ox + 52, y: shoulderY + 40 };         // inner armhole
  const P4 = { x: ox - 10 - flare, y: shoulderY + length };  // cuff outer (widest)
  const P3 = { x: P4.x + cuffW, y: shoulderY + length - 18 }; // cuff inner

  const d = `M ${n(P1.x)} ${n(P1.y)}
    C ${n(P1.x - 14)} ${n(P1.y + length * 0.46)} ${n(P4.x - 8)} ${n(P4.y - length * 0.38)} ${n(P4.x)} ${n(P4.y)}
    L ${n(P3.x)} ${n(P3.y)}
    C ${n(P3.x - 10)} ${n(P3.y - length * 0.34)} ${n(P2.x - 6)} ${n(P2.y + 66)} ${n(P2.x)} ${n(P2.y)}`;

  const cuffLine = `M ${n(P4.x - 2)} ${n(P4.y - 22)} L ${n(P3.x + 4)} ${n(P3.y - 6)}`;

  return { d, cuffLine };
}

const mirror = (d) =>
  d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(2 * CX - parseFloat(x))} ${y}`);

/* ------------------------------ templates ------------------------------- */

/**
 * Each template returns strokes/annotations in a common coordinate space.
 * `ink` is the drawing colour; `tint` fills the cloth.
 */
const TEMPLATES = {
  tee: () => {
    const shoulderY = 350;
    const hemY = 1060;
    const halfTop = 186;
    const halfHem = 200;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 46, neckHalf: 78 });
    const sl = sleeve({ shoulderY, halfTop, length: 206, flare: 22, cuffW: 86 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX + 120)} ${n(hemY - 34)} L ${n(CX - 120)} ${n(hemY - 34)}`,
        `M ${n(CX - 78)} ${n(shoulderY + 4)} C ${n(CX - 48)} ${n(shoulderY + 50)} ${n(CX + 48)} ${n(shoulderY + 50)} ${n(CX + 78)} ${n(shoulderY + 4)}`,
      ],
      dashes: [
        `M ${n(CX - 78)} ${n(shoulderY + 18)} C ${n(CX - 46)} ${n(shoulderY + 62)} ${n(CX + 46)} ${n(shoulderY + 62)} ${n(CX + 78)} ${n(shoulderY + 18)}`,
        `M ${n(CX - 120)} ${n(hemY - 46)} L ${n(CX + 120)} ${n(hemY - 46)}`,
      ],
      annotations: [
        { x: CX, y: 214, label: "GOLA CANELADA" },
        { x: CX, y: hemY + 74, label: "BAINHA DUPLA" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },

  polo: () => {
    const shoulderY = 350;
    const hemY = 1070;
    const halfTop = 188;
    const halfHem = 198;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 40, neckHalf: 74 });
    const sl = sleeve({ shoulderY, halfTop, length: 200, flare: 20, cuffW: 84 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX - 40)} ${n(shoulderY + 34)} L ${n(CX - 40)} ${n(shoulderY + 250)}`,
        `M ${n(CX + 40)} ${n(shoulderY + 34)} L ${n(CX + 40)} ${n(shoulderY + 250)}`,
        `M ${n(CX - 74)} ${n(shoulderY + 2)} L ${n(CX - 30)} ${n(shoulderY + 58)} L ${n(CX + 30)} ${n(shoulderY + 58)} L ${n(CX + 74)} ${n(shoulderY + 2)}`,
        `M ${n(CX - 120)} ${n(hemY - 36)} L ${n(CX + 120)} ${n(hemY - 36)}`,
      ],
      dashes: [
        `M ${n(CX - 120)} ${n(hemY - 48)} L ${n(CX + 120)} ${n(hemY - 48)}`,
        `M ${n(CX - 30)} ${n(shoulderY + 58)} L ${n(CX + 30)} ${n(shoulderY + 58)}`,
      ],
      buttons: [
        { x: CX, y: shoulderY + 96 },
        { x: CX, y: shoulderY + 160 },
        { x: CX, y: shoulderY + 224 },
      ],
      annotations: [
        { x: CX, y: 214, label: "GOLA POLO" },
        { x: CX, y: hemY + 74, label: "BAINHA DUPLA" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },

  shirt: () => {
    const shoulderY = 346;
    const hemY = 1120;
    const halfTop = 196;
    const halfHem = 210;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 44, neckHalf: 82 });
    const sl = sleeve({ shoulderY, halfTop, length: 430, flare: 30, cuffW: 92 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX - 34)} ${n(shoulderY + 30)} L ${n(CX - 34)} ${n(hemY - 20)}`,
        `M ${n(CX + 34)} ${n(shoulderY + 30)} L ${n(CX + 34)} ${n(hemY - 20)}`,
        `M ${n(CX - 82)} ${n(shoulderY + 2)} L ${n(CX - 20)} ${n(shoulderY + 74)} L ${n(CX + 20)} ${n(shoulderY + 74)} L ${n(CX + 82)} ${n(shoulderY + 2)}`,
        `M ${n(CX - 128)} ${n(shoulderY + 190)} L ${n(CX - 34)} ${n(shoulderY + 190)} L ${n(CX - 34)} ${n(shoulderY + 280)} L ${n(CX - 128)} ${n(shoulderY + 280)} Z`,
        `M ${n(CX + 34)} ${n(shoulderY + 170)} L ${n(CX + 128)} ${n(shoulderY + 170)} L ${n(CX + 128)} ${n(shoulderY + 250)} L ${n(CX + 34)} ${n(shoulderY + 250)} Z`,
      ],
      dashes: [
        `M ${n(CX - 140)} ${n(hemY - 40)} L ${n(CX + 140)} ${n(hemY - 40)}`,
        `M ${n(CX - 34)} ${n(shoulderY + 300)} L ${n(CX - 34)} ${n(hemY - 40)}`,
        `M ${n(CX + 34)} ${n(shoulderY + 300)} L ${n(CX + 34)} ${n(hemY - 40)}`,
      ],
      buttons: [
        { x: CX, y: shoulderY + 130 },
        { x: CX, y: shoulderY + 240 },
        { x: CX, y: shoulderY + 350 },
        { x: CX, y: shoulderY + 460 },
        { x: CX, y: shoulderY + 570 },
      ],
      annotations: [
        { x: CX, y: 206, label: "GOLA CAMISEIRA" },
        { x: CX - 210, y: shoulderY + 240, label: "BOLSO PEITO", anchor: "end" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },

  jacket: () => {
    const shoulderY = 350;
    const hemY = 1040;
    const halfTop = 206;
    const halfHem = 218;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 40, neckHalf: 90 });
    const sl = sleeve({ shoulderY, halfTop, length: 400, flare: 28, cuffW: 90 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX - 90)} ${n(shoulderY + 2)} L ${n(CX - 36)} ${n(shoulderY + 96)} L ${n(CX - 36)} ${n(hemY - 14)}`,
        `M ${n(CX + 90)} ${n(shoulderY + 2)} L ${n(CX + 36)} ${n(shoulderY + 96)} L ${n(CX + 36)} ${n(hemY - 14)}`,
        `M ${n(CX - 136)} ${n(shoulderY + 236)} L ${n(CX - 38)} ${n(shoulderY + 236)} L ${n(CX - 38)} ${n(shoulderY + 350)} L ${n(CX - 136)} ${n(shoulderY + 350)} Z`,
        `M ${n(CX + 38)} ${n(shoulderY + 236)} L ${n(CX + 136)} ${n(shoulderY + 236)} L ${n(CX + 136)} ${n(shoulderY + 350)} L ${n(CX + 38)} ${n(shoulderY + 350)} Z`,
        `M ${n(CX - 148)} ${n(hemY - 60)} L ${n(CX + 148)} ${n(hemY - 60)}`,
      ],
      dashes: [
        `M ${n(CX - 38)} ${n(shoulderY + 400)} L ${n(CX - 38)} ${n(hemY - 62)}`,
        `M ${n(CX + 38)} ${n(shoulderY + 400)} L ${n(CX + 38)} ${n(hemY - 62)}`,
        `M ${n(CX - 148)} ${n(hemY - 72)} L ${n(CX + 148)} ${n(hemY - 72)}`,
      ],
      buttons: [
        { x: CX, y: shoulderY + 170 },
        { x: CX, y: shoulderY + 320 },
        { x: CX, y: shoulderY + 470 },
      ],
      annotations: [
        { x: CX, y: 208, label: "GOLA DESPORTIVA" },
        { x: CX + 196, y: shoulderY + 300, label: "BOLSO DUPLO", anchor: "start" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },

  coat: () => {
    const shoulderY = 342;
    const hemY = 1240;
    const halfTop = 208;
    const halfHem = 244;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 44, neckHalf: 96 });
    const sl = sleeve({ shoulderY, halfTop, length: 452, flare: 34, cuffW: 96 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX - 96)} ${n(shoulderY + 2)} L ${n(CX - 30)} ${n(shoulderY + 120)} L ${n(CX - 30)} ${n(hemY - 14)}`,
        `M ${n(CX + 96)} ${n(shoulderY + 2)} L ${n(CX + 30)} ${n(shoulderY + 120)} L ${n(CX + 30)} ${n(hemY - 14)}`,
        `M ${n(CX - 30)} ${n(shoulderY + 120)} L ${n(CX - 96)} ${n(shoulderY + 60)}`,
        `M ${n(CX + 30)} ${n(shoulderY + 120)} L ${n(CX + 96)} ${n(shoulderY + 60)}`,
        `M ${n(CX - 176)} ${n(shoulderY + 520)} L ${n(CX + 176)} ${n(shoulderY + 520)}`,
        `M ${n(CX - 140)} ${n(shoulderY + 560)} L ${n(CX - 40)} ${n(shoulderY + 560)} L ${n(CX - 40)} ${n(shoulderY + 690)} L ${n(CX - 140)} ${n(shoulderY + 690)} Z`,
      ],
      dashes: [
        `M ${n(CX - 30)} ${n(shoulderY + 240)} L ${n(CX - 30)} ${n(hemY - 24)}`,
        `M ${n(CX + 30)} ${n(shoulderY + 240)} L ${n(CX + 30)} ${n(hemY - 24)}`,
        `M ${n(CX - 176)} ${n(hemY - 44)} L ${n(CX + 176)} ${n(hemY - 44)}`,
      ],
      buttons: [
        { x: CX, y: shoulderY + 300 },
        { x: CX, y: shoulderY + 440 },
        { x: CX, y: shoulderY + 580 },
      ],
      annotations: [
        { x: CX, y: 200, label: "GOLA CRUZADA" },
        { x: CX, y: hemY + 84, label: "COMPRIMENTO LONGO" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },

  trousers: () => {
    const waistY = 336;
    const hemY = 1216;
    const halfWaist = 160;
    const halfHem = 138;
    const legGap = 22;
    const leg = `M ${n(CX - halfWaist)} ${n(waistY)}
      L ${n(CX - halfWaist - 6)} ${n(waistY + 120)}
      L ${n(CX - halfHem - 10)} ${n(hemY)}
      L ${n(CX - legGap - 96)} ${n(hemY)}
      L ${n(CX - legGap - 6)} ${n(waistY + 150)}
      L ${n(CX + legGap + 6)} ${n(waistY + 150)}
      L ${n(CX + legGap + 96)} ${n(hemY)}
      L ${n(CX + halfHem + 10)} ${n(hemY)}
      L ${n(CX + halfWaist + 6)} ${n(waistY + 120)}
      L ${n(CX + halfWaist)} ${n(waistY)} Z`;
    return {
      body: leg,
      sleeves: [],
      lines: [
        `M ${n(CX - halfWaist)} ${n(waistY + 64)} L ${n(CX + halfWaist)} ${n(waistY + 64)}`,
        `M ${CX} ${n(waistY + 64)} L ${n(CX - 22)} ${n(waistY + 260)}`,
        `M ${n(CX - halfHem - 10)} ${n(hemY - 46)} L ${n(CX - legGap - 96)} ${n(hemY - 46)}`,
        `M ${n(CX + legGap + 96)} ${n(hemY - 46)} L ${n(CX + halfHem + 10)} ${n(hemY - 46)}`,
        `M ${n(CX - 118)} ${n(waistY + 130)} L ${n(CX - 44)} ${n(waistY + 130)} L ${n(CX - 44)} ${n(waistY + 250)} L ${n(CX - 118)} ${n(waistY + 250)} Z`,
      ],
      dashes: [
        `M ${n(CX - halfWaist)} ${n(waistY + 92)} L ${n(CX + halfWaist)} ${n(waistY + 92)}`,
        `M ${n(CX - halfWaist)} ${n(waistY + 120)} L ${n(CX - halfHem - 10)} ${n(hemY - 58)}`,
      ],
      buttons: [{ x: CX - halfWaist + 44, y: waistY + 32 }],
      annotations: [
        { x: CX, y: 264, label: "CINTURA REGULÁVEL" },
        { x: CX, y: hemY + 82, label: "BAINHA 4 CM" },
      ],
      measure: { y: waistY + 40, from: CX - halfWaist, to: CX + halfWaist, label: "CINTURA" },
    };
  },

  cap: () => {
    const crown = `M ${n(CX - 210)} ${n(700)}
      C ${n(CX - 210)} ${n(452)} ${n(CX - 96)} ${n(360)} ${CX} ${n(360)}
      C ${n(CX + 96)} ${n(360)} ${n(CX + 210)} ${n(452)} ${n(CX + 210)} ${n(700)} Z`;
    return {
      body: crown,
      sleeves: [],
      lines: [
        `M ${n(CX - 210)} ${n(700)} L ${n(CX - 232)} ${n(736)}`,
        `M ${n(CX + 210)} ${n(700)} L ${n(CX + 232)} ${n(736)}`,
        `M ${CX} ${n(360)} L ${CX} ${n(700)}`,
        `M ${n(CX - 116)} ${n(400)} C ${n(CX - 150)} ${n(520)} ${n(CX - 158)} ${n(610)} ${n(CX - 150)} ${n(700)}`,
        `M ${n(CX + 116)} ${n(400)} C ${n(CX + 150)} ${n(520)} ${n(CX + 158)} ${n(610)} ${n(CX + 150)} ${n(700)}`,
        `M ${n(CX - 250)} ${n(742)} C ${n(CX - 90)} ${n(816)} ${n(CX + 90)} ${n(816)} ${n(CX + 250)} ${n(742)} L ${n(CX + 232)} ${n(736)} L ${n(CX - 232)} ${n(736)} Z`,
      ],
      dashes: [
        `M ${n(CX - 210)} ${n(700)} C ${n(CX - 70)} ${n(764)} ${n(CX + 70)} ${n(764)} ${n(CX + 210)} ${n(700)}`,
      ],
      buttons: [{ x: CX, y: 700 }],
      annotations: [
        { x: CX, y: 316, label: "COROA 6 GOMOS" },
        { x: CX, y: 890, label: "ABA CURVA" },
      ],
      measure: { y: 664, from: CX - 210, to: CX + 210, label: "PERÍMETRO" },
    };
  },

  apron: () => {
    const bib = `M ${n(CX - 132)} ${n(392)} L ${n(CX + 132)} ${n(392)} L ${n(CX + 132)} ${n(700)}
      L ${n(CX + 196)} ${n(700)} L ${n(CX + 196)} ${n(1210)} L ${n(CX - 196)} ${n(1210)} L ${n(CX - 196)} ${n(700)} L ${n(CX - 132)} ${n(700)} Z`;
    return {
      body: bib,
      sleeves: [],
      lines: [
        `M ${n(CX - 132)} ${n(392)} L ${n(CX - 96)} ${n(300)}`,
        `M ${n(CX + 132)} ${n(392)} L ${n(CX + 96)} ${n(300)}`,
        `M ${n(CX - 132)} ${n(700)} L ${n(CX + 132)} ${n(700)}`,
        `M ${n(CX - 84)} ${n(742)} L ${n(CX + 84)} ${n(742)} L ${n(CX + 84)} ${n(900)} L ${n(CX - 84)} ${n(900)} Z`,
        `M ${n(CX - 196)} ${n(1120)} L ${n(CX + 196)} ${n(1120)}`,
      ],
      dashes: [
        `M ${n(CX - 132)} ${n(720)} L ${n(CX + 132)} ${n(720)}`,
        `M ${n(CX - 196)} ${n(1136)} L ${n(CX + 196)} ${n(1136)}`,
      ],
      buttons: [
        { x: CX - 84, y: 700 },
        { x: CX + 84, y: 700 },
      ],
      annotations: [
        { x: CX, y: 352, label: "PEITORIL" },
        { x: CX, y: 1258, label: "FITA DE CINTURA" },
      ],
      measure: { y: 806, from: CX - 84, to: CX + 84, label: "BOLSO" },
    };
  },

  bag: () => {
    const shape = `M ${n(CX - 190)} ${n(700)} L ${n(CX + 190)} ${n(700)} L ${n(CX + 210)} ${n(1210)} L ${n(CX - 210)} ${n(1210)} Z`;
    return {
      body: shape,
      sleeves: [],
      lines: [
        `M ${n(CX - 190)} ${n(700)} L ${n(CX - 210)} ${n(1210)}`,
        `M ${n(CX + 190)} ${n(700)} L ${n(CX + 210)} ${n(1210)}`,
        `M ${n(CX - 120)} ${n(700)} C ${n(CX - 120)} ${n(470)} ${n(CX + 120)} ${n(470)} ${n(CX + 120)} ${n(700)}`,
        `M ${n(CX - 190)} ${n(800)} L ${n(CX + 190)} ${n(800)}`,
        `M ${n(CX - 150)} ${n(880)} L ${n(CX + 150)} ${n(880)} L ${n(CX + 150)} ${n(1060)} L ${n(CX - 150)} ${n(1060)} Z`,
      ],
      dashes: [
        `M ${n(CX - 190)} ${n(816)} L ${n(CX + 190)} ${n(816)}`,
        `M ${n(CX - 206)} ${n(1180)} L ${n(CX + 206)} ${n(1180)}`,
      ],
      buttons: [{ x: CX, y: 760 }],
      annotations: [
        { x: CX, y: 632, label: "ASA REFORÇADA" },
        { x: CX, y: 1262, label: "BASE ESTRUTURADA" },
      ],
      measure: { y: 744, from: CX - 190, to: CX + 190, label: "LARGURA" },
    };
  },

  hoodie: () => {
    const shoulderY = 366;
    const hemY = 1100;
    const halfTop = 208;
    const halfHem = 216;
    const v = body({ shoulderY, hemY, halfTop, halfHem, neckDrop: 36, neckHalf: 100 });
    const sl = sleeve({ shoulderY, halfTop, length: 408, flare: 32, cuffW: 94 });
    return {
      body: v,
      sleeves: [sl.d, mirror(sl.d)],
      lines: [
        sl.cuffLine, mirror(sl.cuffLine),
        `M ${n(CX - 104)} ${n(shoulderY + 6)} C ${n(CX - 196)} ${n(shoulderY - 44)} ${n(CX - 150)} ${n(shoulderY - 168)} ${n(CX - 24)} ${n(shoulderY - 176)}`,
        `M ${n(CX + 104)} ${n(shoulderY + 6)} C ${n(CX + 196)} ${n(shoulderY - 44)} ${n(CX + 150)} ${n(shoulderY - 168)} ${n(CX + 24)} ${n(shoulderY - 176)}`,
        `M ${n(CX - 24)} ${n(shoulderY - 176)} C ${n(CX + 6)} ${n(shoulderY - 224)} ${n(CX + 34)} ${n(shoulderY - 206)} ${n(CX + 24)} ${n(shoulderY - 176)}`,
        `M ${n(CX - 96)} ${n(shoulderY + 62)} C ${n(CX - 156)} ${n(shoulderY + 26)} ${n(CX - 128)} ${n(shoulderY - 108)} ${n(CX - 32)} ${n(shoulderY - 124)}`,
        `M ${n(CX - 138)} ${n(hemY - 190)} L ${n(CX + 138)} ${n(hemY - 190)}`,
        `M ${n(CX - 96)} ${n(shoulderY + 120)} L ${n(CX - 96)} ${n(shoulderY + 300)} L ${n(CX - 44)} ${n(shoulderY + 300)}`,
        `M ${n(CX + 96)} ${n(shoulderY + 120)} L ${n(CX + 96)} ${n(shoulderY + 300)} L ${n(CX + 44)} ${n(shoulderY + 300)}`,
      ],
      dashes: [
        `M ${n(CX - 138)} ${n(hemY - 206)} L ${n(CX + 138)} ${n(hemY - 206)}`,
        `M ${n(CX - 60)} ${n(shoulderY + 40)} L ${n(CX - 70)} ${n(shoulderY + 210)}`,
        `M ${n(CX + 60)} ${n(shoulderY + 40)} L ${n(CX + 70)} ${n(shoulderY + 210)}`,
      ],
      annotations: [
        { x: CX, y: 96, label: "CAPUZ DUPLO" },
        { x: CX, y: hemY + 78, label: "CANELADO 6 CM" },
      ],
      measure: { y: shoulderY + 150, from: CX - halfTop, to: CX + halfTop, label: "PEITO" },
    };
  },
};

/* -------------------------------- plate --------------------------------- */

const SURFACES = {
  paper: { top: "#f2efe8", bottom: "#e2ddd2", ink: "#141416", grid: "#141416" },
  bone: { top: "#e8e3d8", bottom: "#d3ccbd", ink: "#16161a", grid: "#16161a" },
  dark: { top: "#0c0c0f", bottom: "#191a1f", ink: "#e9e5dc", grid: "#ffffff" },
  graphite: { top: "#141417", bottom: "#1f2025", ink: "#e6e2d9", grid: "#ffffff" },
};

const slugHash = (slug) => {
  let h = 0;
  for (let i = 0; i < slug.length; i += 1) h = (h * 31 + slug.charCodeAt(i)) % 100000;
  return h;
};

export function flatSvg({ slug, type, surface = "paper", accent = "#7c8fa5", swatch, refLabel }) {
  const template = TEMPLATES[type] ?? TEMPLATES.tee;
  const t = template();
  const s = SURFACES[surface] ?? SURFACES.paper;
  const seed = slugHash(slug);
  const isDark = surface === "dark" || surface === "graphite";
  const ink = s.ink;
  const clothTint = isDark ? "#ffffff" : "#000000";
  const chip = swatch ?? accent;

  const measure = t.measure
    ? `<g stroke="${ink}" stroke-opacity="0.32" stroke-width="1.2" fill="none">
         <path d="M ${t.measure.from - 30} ${t.measure.y} L ${t.measure.to + 30} ${t.measure.y}"/>
         <path d="M ${t.measure.from} ${t.measure.y - 9} L ${t.measure.from} ${t.measure.y + 9}"/>
         <path d="M ${t.measure.to} ${t.measure.y - 9} L ${t.measure.to} ${t.measure.y + 9}"/>
       </g>
       <text x="${CX}" y="${t.measure.y - 16}" text-anchor="middle" font-family="monospace"
             font-size="17" letter-spacing="4" fill="${ink}" fill-opacity="0.42">${esc(t.measure.label)}</text>`
    : "";

  const annotations = (t.annotations ?? [])
    .map(
      (a) => `<g>
        <circle cx="${a.x}" cy="${a.y - 6}" r="3" fill="${ink}" fill-opacity="0.4"/>
        <text x="${a.x}" y="${a.y}" text-anchor="${a.anchor ?? "middle"}" font-family="monospace"
              font-size="16" letter-spacing="3.4" fill="${ink}" fill-opacity="0.4">${esc(a.label)}</text>
      </g>`,
    )
    .join("");

  const buttons = (t.buttons ?? [])
    .map(
      (b) =>
        `<circle cx="${b.x}" cy="${b.y}" r="6.5" fill="none" stroke="${ink}" stroke-opacity="0.55" stroke-width="1.6"/>
         <circle cx="${b.x}" cy="${b.y}" r="1.6" fill="${ink}" fill-opacity="0.55"/>`,
    )
    .join("");

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="ground" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="${s.top}"/><stop offset="1" stop-color="${s.bottom}"/>
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="42%" r="72%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="${isDark ? 0.05 : 0}"/>
      <stop offset="1" stop-color="#000000" stop-opacity="${isDark ? 0.45 : 0.1}"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${s.grid}" stroke-opacity="${isDark ? 0.055 : 0.045}" stroke-width="1"/>
    </pattern>
    <pattern id="grid-major" width="200" height="200" patternUnits="userSpaceOnUse">
      <path d="M 200 0 L 0 0 0 200" fill="none" stroke="${s.grid}" stroke-opacity="${isDark ? 0.09 : 0.07}" stroke-width="1.4"/>
    </pattern>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="${seed % 900}" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#ground)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#grid-major)"/>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>

  <!-- cloth -->
  <g>
    <path d="${t.body}" fill="${clothTint}" fill-opacity="${isDark ? 0.055 : 0.035}"
          stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-opacity="0.9"/>
    ${t.sleeves
      .map(
        (d) =>
          `<path d="${d}" fill="${clothTint}" fill-opacity="${isDark ? 0.055 : 0.035}"
                 stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-opacity="0.9"/>`,
      )
      .join("")}
    ${(t.lines ?? [])
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="${ink}" stroke-opacity="0.5" stroke-width="1.7" stroke-linejoin="round"/>`,
      )
      .join("")}
    ${(t.dashes ?? [])
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="${ink}" stroke-opacity="0.42" stroke-width="1.5"
                 stroke-dasharray="9 7" stroke-linecap="round"/>`,
      )
      .join("")}
    ${buttons}
  </g>

  ${measure}
  ${annotations}

  <!-- header -->
  <g font-family="monospace" fill="${ink}">
    <text x="72" y="96" font-size="26" letter-spacing="9" fill-opacity="0.72">ZERO GRAUS</text>
    <text x="72" y="134" font-size="15" letter-spacing="5" fill-opacity="0.36">FICHA TÉCNICA / DEMO</text>
    <path d="M 72 162 L 1128 162" stroke="${ink}" stroke-opacity="0.16"/>
    <text x="1128" y="96" text-anchor="end" font-size="15" letter-spacing="4" fill-opacity="0.4">${esc((refLabel ?? slug).toUpperCase())}</text>
    <text x="1128" y="134" text-anchor="end" font-size="15" letter-spacing="4" fill-opacity="0.28">ESC. 1:10</text>
  </g>

  <!-- swatch + footer -->
  <g font-family="monospace" fill="${ink}">
    <rect x="72" y="1364" width="46" height="46" fill="${chip}" fill-opacity="0.9"/>
    <rect x="72" y="1364" width="46" height="46" fill="none" stroke="${ink}" stroke-opacity="0.25"/>
    <text x="136" y="1383" font-size="14" letter-spacing="3.4" fill-opacity="0.4">COR / DEMO</text>
    <text x="136" y="1406" font-size="14" letter-spacing="3.4" fill-opacity="0.24">${esc(chip.toUpperCase())}</text>
    <path d="M 72 1428 L 1128 1428" stroke="${ink}" stroke-opacity="0.14"/>
    <text x="72" y="1458" font-size="13" letter-spacing="3" fill-opacity="0.3">IMAGEM DE DEMONSTRAÇÃO — FOTOGRAFIA OFICIAL PENDENTE</text>
    <text x="1128" y="1458" text-anchor="end" font-size="13" letter-spacing="3" fill-opacity="0.3">ZERO GRAUS®</text>
  </g>

  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="${isDark ? 0.05 : 0.035}"/>
</svg>`;
}

export async function garmentPlate(opts) {
  const svg = flatSvg(opts);
  return sharp(Buffer.from(svg)).webp({ quality: 82, effort: 4 }).toBuffer();
}

/** Wide category plate: same construction language, landscape crop. */
export async function categoryPlate({ label, accent, surface = "graphite" }) {
  const s = SURFACES[surface] ?? SURFACES.graphite;
  const isDark = surface === "dark" || surface === "graphite";
  const ink = s.ink;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${s.top}"/><stop offset="1" stop-color="${s.bottom}"/>
    </linearGradient>
    <pattern id="gr" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="${s.grid}" stroke-opacity="${isDark ? 0.06 : 0.05}"/>
    </pattern>
    <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0.06"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#g)"/>
  <rect width="1600" height="1000" fill="url(#gr)"/>
  <rect x="900" y="110" width="560" height="780" fill="url(#acc)"/>
  <g fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="2">
    <path d="M 980 700 L 1120 470 L 1260 700 Z"/>
    <path d="M 1120 470 L 1120 890"/>
    <circle cx="1120" cy="470" r="16"/>
  </g>
  <g font-family="monospace" fill="${ink}">
    <text x="90" y="120" font-size="22" letter-spacing="8" fill-opacity="0.6">ZERO GRAUS</text>
    <text x="90" y="800" font-size="64" letter-spacing="6" fill-opacity="0.92">${esc(label.toUpperCase())}</text>
    <path d="M 90 838 L 1510 838" stroke="${ink}" stroke-opacity="0.16"/>
    <text x="90" y="880" font-size="17" letter-spacing="4" fill-opacity="0.35">CATEGORIA / IMAGEM DE DEMONSTRAÇÃO</text>
  </g>
</svg>`;
  return sharp(Buffer.from(svg)).webp({ quality: 84, effort: 4 }).toBuffer();
}
