/**
 * DEMO CATALOGUE — NOT REAL COMMERCIAL DATA
 * =========================================
 * ZERO GRAUS UNIFORMES — uniformes ESCOLARES para crianças.
 *
 * Every product below is demo-only:
 *   • `isDemo: true` in the database
 *   • prices are illustrative MZN values, NOT the store's 2027 prices
 *   • sizes are the two ladders schools actually use: by age (4–16) and by
 *     height in centimetres (104–176)
 *
 * The storefront shows a persistent demo banner while any published product is
 * flagged demo, and `npm run db:go-live` archives all of them in one step.
 *
 * Colour names are the ones written on a school's uniform list — azul-marinho,
 * branco, bege, verde, xadrez — and every colour carries a `code` so the same
 * colour is spelled identically across products. A parent comparing the navy
 * shirt with the navy cardigan must not have to wonder whether "Azul Noite"
 * and "Azul Petróleo" are the same fabric.
 */

/**
 * The school colour book.
 *
 * `hex` is the swatch shown in the UI and the value the technical plate uses;
 * it is a faithful approximation, not a Pantone reference. `code` is stable and
 * is what a variant, a URL and a photograph file are keyed on.
 */
export const SCHOOL_COLOURS = {
  "azul-marinho": { name: "Azul-marinho", hex: "#26364d" },
  "azul-claro": { name: "Azul-claro", hex: "#7f9cb8" },
  branco: { name: "Branco", hex: "#f2f0ea" },
  "cinza-claro": { name: "Cinza-claro", hex: "#b4b6b8" },
  "cinza-escuro": { name: "Cinza-escuro", hex: "#4a4d52" },
  bege: { name: "Bege", hex: "#cbbd9e" },
  caqui: { name: "Caqui", hex: "#a3936f" },
  "verde-escola": { name: "Verde-escola", hex: "#3f5d45" },
  "verde-menta": { name: "Verde-menta", hex: "#9dbba8" },
  "vermelho-escola": { name: "Vermelho-escola", hex: "#8c3b34" },
  preto: { name: "Preto", hex: "#1c1c1f" },
  xadrez: { name: "Xadrez", hex: "#6b6455" },
};

/** Look up a colour by code, failing loudly at seed time rather than silently. */
export function colour(code) {
  const entry = SCHOOL_COLOURS[code];
  if (!entry) throw new Error(`cor desconhecida: ${code}`);
  return { code, ...entry };
}

const AGES = ["4", "6", "8", "10", "12", "14"];
const AGES_WIDE = ["4", "6", "8", "10", "12", "14", "16"];
const AGES_EARLY = ["4", "6", "8", "10", "12"];

export const CATEGORIES = [
  {
    slug: "camisas-e-camiseiras",
    name: "Camisas & Camiseiras",
    description:
      "Camisas de uniforme escolar, manga curta e comprida, em tecido lavável que aguenta o ano inteiro.",
    plate: { accent: "#4a5f7a", surface: "graphite" },
    sortOrder: 10,
  },
  {
    slug: "polo-e-t-shirts",
    name: "Polo & T-shirts",
    description: "Polo e t-shirts do uniforme diário, em algodão e malha leve, com gola reforçada.",
    plate: { accent: "#5b6f52", surface: "dark" },
    sortOrder: 20,
  },
  {
    slug: "calcas-e-saias",
    name: "Calças & Saias",
    description:
      "Calças e saias de uniforme com cintura ajustável — a peça que mais muda durante o ano.",
    plate: { accent: "#6d6252", surface: "dark" },
    sortOrder: 30,
  },
  {
    slug: "casacos-e-coletes",
    name: "Casacos & Coletes",
    description: "Casacos, coletes e blusões de uniforme para as manhãs frias e o resto do dia.",
    plate: { accent: "#3f4a5a", surface: "graphite" },
    sortOrder: 40,
  },
  {
    slug: "fatos-completos",
    name: "Fatos Completos",
    description:
      "Conjuntos completos de uniforme, prontos para o primeiro dia — uma peça, um preço.",
    plate: { accent: "#54524a", surface: "dark" },
    sortOrder: 50,
  },
  {
    slug: "acessorios-de-uniforme",
    name: "Acessórios",
    description: "Meias, laços, cintos e bonés que completam o uniforme da escola.",
    plate: { accent: "#6b6b70", surface: "dark" },
    sortOrder: 60,
  },
];

/**
 * @type {Array<{
 *   slug: string, name: string, sku: string, category: string, type: string,
 *   description: string, basePrice: number, ladder: "age"|"height"|"auto",
 *   palette: Array<{code: string, surface: string, sizes: string[]}>,
 *   featured?: boolean
 * }>}
 */
export const PRODUCTS = [
  /* ------------------------- camisas & camiseiras ------------------------ */
  {
    slug: "camisa-manga-curta",
    name: "Camisa de Uniforme Manga Curta",
    sku: "ZG-CMC-01",
    category: "camisas-e-camiseiras",
    type: "shirt",
    featured: true,
    ladder: "age",
    description:
      "Camisa de uniforme escolar de manga curta, colarinho simples e bolso de peito. Tecido leve, pensado para o calor da sala de aula e para lavar muitas vezes por semana. Corte folgado para crescer com o aluno.",
    basePrice: 125000,
    palette: [
      { code: "branco", surface: "dark", sizes: AGES_WIDE },
      { code: "azul-claro", surface: "dark", sizes: AGES_WIDE },
    ],
  },
  {
    slug: "camisa-manga-comprida",
    name: "Camisa de Uniforme Manga Comprida",
    sku: "ZG-CML-02",
    category: "camisas-e-camiseiras",
    type: "shirt",
    featured: true,
    ladder: "age",
    description:
      "A mesma camisa de uniforme em manga comprida, para os meses mais frescos e para as escolas que pedem manga comprida todo o ano. Punho com botão e colarinho reforçado.",
    basePrice: 145000,
    palette: [
      { code: "branco", surface: "dark", sizes: AGES_WIDE },
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
    ],
  },
  {
    slug: "camiseira-xadrez",
    name: "Camiseira Xadrez",
    sku: "ZG-CXZ-03",
    category: "camisas-e-camiseiras",
    type: "shirt",
    ladder: "age",
    description:
      "Camiseira de uniforme em xadrez, com botões frontais e dois bolsos. A peça que muitas escolas usam por cima da t-shirt nos dias de apresentação.",
    basePrice: 165000,
    palette: [{ code: "xadrez", surface: "graphite", sizes: AGES }],
  },

  /* --------------------------- polo & t-shirts -------------------------- */
  {
    slug: "polo-escolar",
    name: "Polo de Uniforme",
    sku: "ZG-POL-04",
    category: "polo-e-t-shirts",
    type: "polo",
    featured: true,
    ladder: "age",
    description:
      "Polo de uniforme em algodão, gola canelada e dois botões. A peça mais pedida pelas escolas — aguenta lavagens seguidas e mantém a cor.",
    basePrice: 95000,
    palette: [
      { code: "branco", surface: "dark", sizes: AGES_WIDE },
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
      { code: "verde-escola", surface: "dark", sizes: AGES_EARLY },
    ],
  },
  {
    slug: "t-shirt-escolar",
    name: "T-shirt de Uniforme",
    sku: "ZG-TSH-05",
    category: "polo-e-t-shirts",
    type: "tee",
    ladder: "age",
    description:
      "T-shirt de uniforme em algodão, gola redonda reforçada com fita interior. Base do uniforme de educação física e dos dias de calor.",
    basePrice: 75000,
    palette: [
      { code: "branco", surface: "dark", sizes: AGES_WIDE },
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
      { code: "cinza-claro", surface: "dark", sizes: AGES_WIDE },
    ],
  },
  {
    slug: "polo-manga-comprida",
    name: "Polo Manga Comprida",
    sku: "ZG-PMC-06",
    category: "polo-e-t-shirts",
    type: "polo",
    ladder: "age",
    description:
      "Polo de manga comprida para o uniforme de Inverno. Mesma malha da polo de manga curta, com punho canelado.",
    basePrice: 125000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: AGES },
      { code: "verde-escola", surface: "dark", sizes: AGES },
    ],
  },

  /* --------------------------- calças & saias --------------------------- */
  {
    slug: "calca-de-uniforme",
    name: "Calça de Uniforme",
    sku: "ZG-CAL-07",
    category: "calcas-e-saias",
    type: "trousers",
    featured: true,
    ladder: "age",
    description:
      "Calça de uniforme com cintura elástica ajustável por dentro — cresce com o aluno sem perder o caimento. Bolsos laterais e bainha que pode ser solta.",
    basePrice: 165000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
      { code: "preto", surface: "dark", sizes: AGES_WIDE },
      { code: "caqui", surface: "dark", sizes: AGES },
    ],
  },
  {
    slug: "saia-de-uniforme",
    name: "Saia de Uniforme Pregueada",
    sku: "ZG-SAI-08",
    category: "calcas-e-saias",
    type: "skirt",
    featured: true,
    ladder: "age",
    description:
      "Saia pregueada de uniforme, com cós elástico e forro curto. As pregas são cosidas na barra para não se desfazerem na lavagem.",
    basePrice: 155000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
      { code: "xadrez", surface: "graphite", sizes: AGES },
      { code: "cinza-escuro", surface: "graphite", sizes: AGES },
    ],
  },
  {
    slug: "calca-de-fato",
    name: "Calça de Fato de Uniforme",
    sku: "ZG-CFA-09",
    category: "calcas-e-saias",
    type: "trousers",
    ladder: "height",
    description:
      "Calça de fato para o uniforme de cerimónia. Corte direito com vinco, forro parcial e cós com presilhas. Escolhida por altura para assentar bem.",
    basePrice: 215000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: ["104", "116", "128", "140", "152", "164"] },
      { code: "cinza-escuro", surface: "graphite", sizes: ["104", "116", "128", "140", "152"] },
    ],
  },

  /* ------------------------- casacos & coletes -------------------------- */
  {
    slug: "casaco-de-uniforme",
    name: "Casaco de Uniforme",
    sku: "ZG-CAS-10",
    category: "casacos-e-coletes",
    type: "jacket",
    featured: true,
    ladder: "age",
    description:
      "Casaco de uniforme com fecho, gola subida e dois bolsos. Forro leve para as manhãs frias de Junho e Julho, sem pesar na mochila.",
    basePrice: 245000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: AGES_WIDE },
      { code: "verde-escola", surface: "dark", sizes: AGES },
    ],
  },
  {
    slug: "colete-de-uniforme",
    name: "Colete de Uniforme",
    sku: "ZG-COL-11",
    category: "casacos-e-coletes",
    type: "vest",
    ladder: "age",
    description:
      "Colete de malha para o uniforme de meia-estação. Veste por cima da camisa sem marcar, e é a peça que os pais pedem em dois tamanhos por ano.",
    basePrice: 135000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: AGES },
      { code: "cinza-escuro", surface: "graphite", sizes: AGES },
      { code: "vermelho-escola", surface: "dark", sizes: AGES_EARLY },
    ],
  },
  {
    slug: "blusao-de-fato",
    name: "Blusão de Fato de Uniforme",
    sku: "ZG-BFA-12",
    category: "casacos-e-coletes",
    type: "jacket",
    ladder: "height",
    description:
      "Blusão de fato para o uniforme de cerimónia e eventos da escola. Botões forrados e forro completo, escolhido por altura.",
    basePrice: 285000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: ["104", "116", "128", "140", "152", "164"] },
    ],
  },

  /* --------------------------- fatos completos -------------------------- */
  {
    slug: "fato-completo-manga-curta",
    name: "Fato Completo Manga Curta",
    sku: "ZG-FMC-13",
    category: "fatos-completos",
    type: "set",
    featured: true,
    ladder: "age",
    description:
      "Conjunto pronto para o primeiro dia: camisa de manga curta, calça ou saia à escolha e laço. Uma referência, um preço, sem ter de juntar peças na loja.",
    basePrice: 345000,
    palette: [
      { code: "branco", surface: "dark", sizes: AGES_WIDE },
      { code: "azul-claro", surface: "dark", sizes: AGES },
    ],
  },
  {
    slug: "fato-completo-manga-comprida",
    name: "Fato Completo Manga Comprida",
    sku: "ZG-FMG-14",
    category: "fatos-completos",
    type: "set",
    ladder: "height",
    description:
      "Conjunto completo de manga comprida para o uniforme de cerimónia: camisa, calça de fato e casaco. Escolhido por altura para o conjunto assentar como deve.",
    basePrice: 465000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: ["104", "116", "128", "140", "152", "164"] },
      { code: "cinza-escuro", surface: "graphite", sizes: ["104", "116", "128", "140", "152"] },
    ],
  },

  /* ---------------------------- acessórios ----------------------------- */
  {
    slug: "laco-de-uniforme",
    name: "Laço de Uniforme",
    sku: "ZG-LAC-15",
    category: "acessorios-de-uniforme",
    type: "bow",
    ladder: "auto",
    description:
      "Laço de uniforme pré-armado com elástico, para prender em segundos. Disponível nas cores do livro da escola.",
    basePrice: 45000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: ["Único"] },
      { code: "vermelho-escola", surface: "dark", sizes: ["Único"] },
      { code: "xadrez", surface: "graphite", sizes: ["Único"] },
    ],
  },
  {
    slug: "meias-escolares",
    name: "Meias Escolares",
    sku: "ZG-MEI-16",
    category: "acessorios-de-uniforme",
    type: "socks",
    ladder: "auto",
    description:
      "Meias escolares de algodão com punho canelado, vendidas em par. Brancas para o uniforme diário, azul-marinho para o de cerimónia.",
    basePrice: 25000,
    palette: [
      { code: "branco", surface: "dark", sizes: ["Único"] },
      { code: "azul-marinho", surface: "graphite", sizes: ["Único"] },
    ],
  },
  {
    slug: "cinto-escolar",
    name: "Cinto Escolar",
    sku: "ZG-CIN-17",
    category: "acessorios-de-uniforme",
    type: "belt",
    ladder: "auto",
    description:
      "Cinto escolar com fivela metálica e furos em toda a extensão, para acompanhar o crescimento. Para as calças e saias de fato.",
    basePrice: 65000,
    palette: [
      { code: "preto", surface: "dark", sizes: ["Único"] },
      { code: "caqui", surface: "dark", sizes: ["Único"] },
    ],
  },
  {
    slug: "bone-escolar",
    name: "Boné Escolar",
    sku: "ZG-BON-18",
    category: "acessorios-de-uniforme",
    type: "cap",
    ladder: "auto",
    description:
      "Boné de uniforme para as actividades ao ar livre e visitas de estudo. Aba curva e fecho ajustável por dentro.",
    basePrice: 55000,
    palette: [
      { code: "azul-marinho", surface: "graphite", sizes: ["Único"] },
      { code: "verde-escola", surface: "dark", sizes: ["Único"] },
    ],
  },
];
