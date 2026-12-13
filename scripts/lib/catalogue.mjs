/**
 * DEMO CATALOGUE — NOT REAL COMMERCIAL DATA
 * =========================================
 * Every product below is demo-only:
 *   • `isDemo: true` in the database
 *   • prices are illustrative MZN values, NOT the store's 2027 prices
 *   • imagery is generated tech flats, NOT photographs of real garments
 *
 * The storefront shows a persistent demo banner while any published product is
 * flagged demo, and `npm run db:go-live` archives all of them in one step.
 *
 * Names, references and descriptions describe uniform *categories* the store
 * actually carries (camisa, calça, blusão, bata, polo, boné, avental); no
 * invented brand collaborations, certifications or materials grades.
 */

export const CATEGORIES = [
  {
    slug: "camisas",
    name: "Camisas",
    description:
      "Camisas de trabalho com colarinho estruturado, tecido resistente e acabamentos reforçados.",
    plate: { accent: "#7f93ab", surface: "graphite" },
    sortOrder: 10,
  },
  {
    slug: "polos",
    name: "Polos",
    description: "Polos em malha de algodão com gola canelada, para fardamento diário.",
    plate: { accent: "#8f9a86", surface: "dark" },
    sortOrder: 20,
  },
  {
    slug: "calcas",
    name: "Calças",
    description: "Calças técnicas e de serviço, com bainhas reforçadas e bolsos utilitários.",
    plate: { accent: "#5d6b7d", surface: "dark" },
    sortOrder: 30,
  },
  {
    slug: "blusoes",
    name: "Blusões",
    description: "Jaquetas de trabalho para turnos, com bolsos duplos e fecho reforçado.",
    plate: { accent: "#4a5560", surface: "graphite" },
    sortOrder: 40,
  },
  {
    slug: "batas-e-aventais",
    name: "Batas & Aventais",
    description: "Batas e aventais para cozinha, clínica e atendimento ao público.",
    plate: { accent: "#a89a7c", surface: "dark" },
    sortOrder: 50,
  },
  {
    slug: "acessorios",
    name: "Acessórios",
    description: "Bonés, sacos de serviço e complementos de uniforme.",
    plate: { accent: "#8b8b93", surface: "dark" },
    sortOrder: 60,
  },
];

/** @type {Array<{slug:string,name:string,sku:string,category:string,type:string,description:string,basePrice:number,palette:Array<{name:string,hex:string,surface:string,sizes:string[]}>,featured?:boolean}>} */
export const PRODUCTS = [
  {
    slug: "camisa-operacional-manga-longa",
    name: "Camisa Operacional Manga Longa",
    sku: "ZG-CML-01",
    category: "camisas",
    type: "shirt",
    featured: true,
    description:
      "Camisa operacional de manga longa com colarinho estruturado, pala de botões e dois bolsos de peito. Corte recto pensado para uso prolongado em turno. Confeccionada em Moçambique pela ZERO GRAUS.",
    basePrice: 245000,
    palette: [
      { name: "Azul Petróleo", hex: "#2b3b50", surface: "graphite", sizes: ["S", "M", "L", "XL", "XXL"] },
      { name: "Cinza Chumbo", hex: "#3c4046", surface: "dark", sizes: ["S", "M", "L", "XL"] },
    ],
  },
  {
    slug: "camisa-operacional-manga-curta",
    name: "Camisa Operacional Manga Curta",
    sku: "ZG-CMC-02",
    category: "camisas",
    type: "shirt",
    description:
      "Versão de manga curta da camisa operacional, para climas quentes e turnos diurnos. Mesmo colarinho estruturado, mesma pala de botões, tecido mais leve.",
    basePrice: 215000,
    palette: [
      { name: "Branco Osso", hex: "#dfdacd", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
      { name: "Areia", hex: "#b8a98d", surface: "dark", sizes: ["M", "L", "XL"] },
    ],
  },
  {
    slug: "polo-servico",
    name: "Polo de Serviço",
    sku: "ZG-PSV-03",
    category: "polos",
    type: "polo",
    featured: true,
    description:
      "Polo em malha de algodão com gola canelada, carcela de três botões e bainha dupla. Peça base de fardamento para atendimento e balcão.",
    basePrice: 165000,
    palette: [
      { name: "Verde Musgo", hex: "#55603f", surface: "graphite", sizes: ["XS", "S", "M", "L", "XL"] },
      { name: "Preto", hex: "#1b1b1e", surface: "dark", sizes: ["S", "M", "L", "XL", "XXL"] },
    ],
  },
  {
    slug: "polo-tecnica",
    name: "Polo Técnica",
    sku: "ZG-PTC-04",
    category: "polos",
    type: "polo",
    description:
      "Polo de malha técnica leve, com gola reforçada e costuras planas. Pensada para equipas em movimento e lavagens frequentes.",
    basePrice: 185000,
    palette: [
      { name: "Grafite", hex: "#33363b", surface: "dark", sizes: ["S", "M", "L", "XL"] },
      { name: "Azul Ice", hex: "#5c7f9c", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
    ],
  },
  {
    slug: "calca-servico-recta",
    name: "Calça de Serviço Recta",
    sku: "ZG-CSR-05",
    category: "calcas",
    type: "trousers",
    featured: true,
    description:
      "Calça de serviço de corte recto, cintura regulável com presilhas, bolsos laterais e bainha reforçada. Tecido com resistência a abrasão para uso diário.",
    basePrice: 295000,
    palette: [
      { name: "Preto Técnico", hex: "#1d1e22", surface: "graphite", sizes: ["36", "38", "40", "42", "44", "46"] },
      { name: "Caqui", hex: "#8d7f63", surface: "dark", sizes: ["38", "40", "42", "44"] },
    ],
  },
  {
    slug: "calca-cargo-operacional",
    name: "Calça Cargo Operacional",
    sku: "ZG-CCO-06",
    category: "calcas",
    type: "trousers",
    description:
      "Calça cargo com bolsos de perna, reforço nos joelhos e cós com presilhas laterais. Para trabalho de campo e equipas técnicas.",
    basePrice: 325000,
    palette: [
      { name: "Verde Operacional", hex: "#3f4a38", surface: "dark", sizes: ["38", "40", "42", "44", "46"] },
      { name: "Grafite", hex: "#2c2e33", surface: "graphite", sizes: ["36", "38", "40", "42", "44"] },
    ],
  },
  {
    slug: "blusao-operacional",
    name: "Blusão Operacional",
    sku: "ZG-BOP-07",
    category: "blusoes",
    type: "jacket",
    featured: true,
    description:
      "Blusão de trabalho com gola desportiva, dois bolsos de peito com portinhola e fecho central. Camada exterior para turnos noturnos e deslocações.",
    basePrice: 465000,
    palette: [
      { name: "Charcoal", hex: "#2a2c31", surface: "graphite", sizes: ["S", "M", "L", "XL", "XXL"] },
      { name: "Azul Noite", hex: "#25313f", surface: "dark", sizes: ["M", "L", "XL"] },
    ],
  },
  {
    slug: "blusao-com-capuz",
    name: "Blusão Com Capuz",
    sku: "ZG-BCP-08",
    category: "blusoes",
    type: "hoodie",
    description:
      "Blusão com capuz duplo, cordão de ajuste e punhos canelados. Peça de abrigo para equipas em turnos madrugada.",
    basePrice: 425000,
    palette: [
      { name: "Osso", hex: "#cfc8b8", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
      { name: "Preto", hex: "#1c1c1f", surface: "dark", sizes: ["M", "L", "XL", "XXL"] },
    ],
  },
  {
    slug: "bata-atuacao",
    name: "Bata de Actuação",
    sku: "ZG-BAT-09",
    category: "batas-e-aventais",
    type: "coat",
    description:
      "Bata comprida de corte cruzado, com fecho de pressão e dois bolsos frontais. Para farmácia, laboratório e atendimento clínico.",
    basePrice: 265000,
    palette: [
      { name: "Branco Clínico", hex: "#e6e2d8", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
      { name: "Verde Clínico", hex: "#4c6b5c", surface: "graphite", sizes: ["S", "M", "L"] },
    ],
  },
  {
    slug: "avental-cozinha",
    name: "Avental de Cozinha",
    sku: "ZG-AVC-10",
    category: "batas-e-aventais",
    type: "apron",
    description:
      "Avental de cozinha com peitoril, bolso central de duas divisórias e fita de cintura ajustável. Tecido lavável a alta temperatura.",
    basePrice: 145000,
    palette: [
      { name: "Linho Escuro", hex: "#3b3a34", surface: "dark", sizes: ["Único"] },
      { name: "Areia", hex: "#a89a7c", surface: "dark", sizes: ["Único"] },
    ],
  },
  {
    slug: "bone-servico",
    name: "Boné de Serviço",
    sku: "ZG-BON-11",
    category: "acessorios",
    type: "cap",
    description:
      "Boné de seis gomos com aba curva e fecho ajustável. Complemento de fardamento para trabalho exterior.",
    basePrice: 95000,
    palette: [
      { name: "Preto", hex: "#1a1a1d", surface: "dark", sizes: ["Único"] },
      { name: "Azul Petróleo", hex: "#2b3b50", surface: "graphite", sizes: ["Único"] },
    ],
  },
  {
    slug: "saco-de-servico",
    name: "Saco de Serviço",
    sku: "ZG-SSV-12",
    category: "acessorios",
    type: "bag",
    description:
      "Saco de serviço com asa reforçada, base estruturada e bolso interior. Para transporte de ferramenta e material de turno.",
    basePrice: 195000,
    palette: [
      { name: "Grafite", hex: "#2f3136", surface: "dark", sizes: ["Único"] },
      { name: "Caqui", hex: "#8d7f63", surface: "dark", sizes: ["Único"] },
    ],
  },
  {
    slug: "tee-basica-uniforme",
    name: "T-shirt Base de Uniforme",
    sku: "ZG-TSR-13",
    category: "polos",
    type: "tee",
    description:
      "T-shirt de algodão com gola canelada e bainha dupla. Peça interior de uniforme ou uso em eventos da marca.",
    basePrice: 125000,
    palette: [
      { name: "Branco Osso", hex: "#e2ddd1", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
      { name: "Preto", hex: "#191919", surface: "graphite", sizes: ["S", "M", "L", "XL", "XXL"] },
    ],
  },
  {
    slug: "camisa-manga-curta-linho",
    name: "Camisa Manga Curta Linho",
    sku: "ZG-CML-14",
    category: "camisas",
    type: "shirt",
    description:
      "Camisa de manga curta em mistura de linho, para equipas de sala e recepção em clima quente. Colarinho aberto e bolso de peito.",
    basePrice: 235000,
    palette: [
      { name: "Areia Clara", hex: "#c2b295", surface: "graphite", sizes: ["S", "M", "L", "XL"] },
      { name: "Azul Claro", hex: "#7d93a6", surface: "dark", sizes: ["M", "L", "XL"] },
    ],
  },
];
