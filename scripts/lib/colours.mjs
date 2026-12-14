/**
 * WHAT EACH SCHOOL COLOUR ACTUALLY IS
 * ===================================
 * A colour name on a school list is not just a swatch — it is a fabric, a
 * finish and a way of wearing the uniform. "Azul-marinho" on a uniform means the
 * deep navy that hides ink and wear and is worn weekly; "branco" means the shirt
 * that is worn against the skin and shows every mark; "xadrez" means a checked
 * cloth, never a plain dye.
 *
 * So each colour gets its own description and, where it genuinely differs, its
 * own garment type. One colour's text may never stand in for another's: a parent
 * comparing two polo shirts in different colours must be able to read what is
 * different about the cloth, not just see two circles of paint.
 *
 * Every entry is written for this demo and is not a real catalogue claim. The
 * storefront shows the demo banner while these products are published.
 */

/**
 * @typedef {{
 *   description: string,
 *   type?: string,
 *   note?: string
 * }} ColourProfile
 *
 * `description` — one or two sentences on the colour itself, appended to the
 *   product description on that colourway.
 * `type` — overrides the product's garment type when the colour changes what the
 *   article *is* (the checked shirt is a camiseira, not a plain shirt).
 * `note` — the small practical line printed next to the swatch.
 */

/** @type {Record<string, ColourProfile>} */
export const COLOUR_PROFILES = {
  "azul-marinho": {
    description:
      "Azul-marinho fundo, tingido em banho, com a profundidade que as escolas pedem para o uniforme diário. Absorve a luz, esconde manchas de tinta e caneta e mantém o tom depois de lavado.",
    note: "Cor de uso diário — a que menos mostra o desgaste.",
  },
  "azul-claro": {
    description:
      "Azul-claro suave, o tom claro do uniforme de Verão. Reflete o calor em vez de o guardar, por isso é o preferido para as salas sem ar condicionado.",
    note: "Tom de Verão, para os dias mais quentes.",
  },
  branco: {
    description:
      "Branco natural, sem o azulado dos branqueadores ópticos. É o branco que se usa à pele nas camisas de uniforme e que a escola exige nas cerimónias.",
    note: "Lavar separado das cores escuras.",
  },
  "cinza-claro": {
    description:
      "Cinza-claro neutro, quente e não prateado. O tom discreto que combina com qualquer cor de emblema e não pesa no conjunto.",
    note: "Combina com qualquer cor de emblema.",
  },
  "cinza-escuro": {
    description:
      "Cinza-escuro grafite, com um fundo quente que evita o ar de fato executivo. É o cinza das calças e casacos de uniforme de Inverno.",
    note: "Tom de Inverno, para peças de exterior.",
  },
  bege: {
    description:
      "Bege arenoso, tirado do linho cru. O tom mais claro da família dos caquis, escolhido para os uniformes de Verão que não podem ser brancos.",
    note: "Tom claro de Verão, sem ser branco.",
  },
  caqui: {
    description:
      "Caqui esverdeado, o tom dos uniformes de campo e de educação física. Disfarça pó e terra melhor do que qualquer outra cor do livro.",
    note: "A cor que melhor disfarça pó e terra.",
  },
  "verde-escola": {
    description:
      "Verde-escola profundo, entre o musgo e o pinho. É a cor de clube da maioria das escolas e a que dá o contraste clássico com o azul-marinho.",
    note: "Cor de clube — contraste clássico com azul-marinho.",
  },
  "verde-menta": {
    description:
      "Verde-menta pálido, lavado, quase acinzentado. Usado nos polos e nas peças de Verão em que o verde-escola seria demasiado escuro.",
    note: "Versão clara do verde, para o Verão.",
  },
  "vermelho-escola": {
    description:
      "Vermelho-escola fechado, com fundo de tijolo em vez de cereja. É o vermelho dos emblemas e dos laços, escolhido para não virar rosa na lavagem.",
    note: "Tom de emblema — não desbota para rosa.",
  },
  preto: {
    description:
      "Preto uniforme, tingido a quente para não ficar azulado sob luz fria. É o preto das calças de cerimónia e dos cintos de uniforme.",
    note: "O preto das peças de cerimónia.",
  },
  xadrez: {
    description:
      "Xadrez de uniforme em quatro fios sobre fundo neutro — o tecido que a escola reconhece ao longe. Não é um tingimento: é um tecido, por isso a peça é sempre uma camiseira ou uma saia, nunca uma camisa lisa.",
    note: "Tecido de xadrez, não é tingimento liso.",
  },
};

/** Throws at seed time rather than silently shipping a colour with no copy. */
export function colourProfile(code) {
  const profile = COLOUR_PROFILES[code];
  if (!profile) throw new Error(`perfil de cor em falta: ${code}`);
  return profile;
}

/**
 * The garment type a colourway actually is.
 *
 * Some colours change the article: the checked cloth is a camiseira, not a
 * plain shirt. Everything else keeps the product's own type. Kept as one
 * function so the seed, the plate and the UI all answer this the same way.
 */
export const COLOUR_TYPE_OVERRIDES = {
  xadrez: "check-shirt",
};

/**
 * The checked cloth as a skirt: same cloth, different garment. Kept separate
 * from the shirt override because the plate draws the silhouette, and a skirt
 * drawn as a shirt is exactly the "one type standing in for another" error.
 */
export const COLOUR_TYPE_BY_PRODUCT = {
  "saia-de-uniforme": { xadrez: "check-skirt" },
};

export function typeFor(code, productType, productSlug) {
  const byProduct = productSlug ? COLOUR_TYPE_BY_PRODUCT[productSlug]?.[code] : undefined;
  return byProduct ?? COLOUR_TYPE_OVERRIDES[code] ?? productType;
}
