/* ============================================================
   ZERO GRAUS — Dados do site
   ------------------------------------------------------------
   TUDO o que precisa editar está neste ficheiro:
   contactos, preços, produtos, artigos do blog, FAQ e
   testemunhos. Altere aqui e o site atualiza-se sozinho.
   ============================================================ */

/* ---------- CONFIGURAÇÃO GERAL (edite os seus dados aqui) ---------- */
const CONFIG = {
  marca: {
    nome: "Zerograus",
    dominio: "Uniformes Escolares",
    tagline: "Uniformes escolares feitos para durar o ano inteiro.",
  },
  contactos: {
    telefone: "+351 239 000 000",
    telefoneLink: "+351239000000",
    whatsapp: "351912345678",              // apenas números, com indicativo
    email: "geral@zerograusuniforme.pt",
    morada: "Rua da Escola, 42",
    localidade: "3200-225 Lousã — Coimbra",
    horario: "Seg–Sex: 9h00–18h00 · Sáb: 9h00–13h00",
  },
  redes: {
    facebook: "https://facebook.com/zerograusuniforme",
    instagram: "https://instagram.com/zerograusuniforme",
    linkedin: "https://linkedin.com/company/zerograusuniforme",
  },
  moeda: "€",
};

/* ---------- CATEGORIAS ---------- */
const CATEGORIAS = [
  { id: "basico",   nome: "Básicos" },
  { id: "exterior", nome: "Exterior" },
  { id: "desporto", nome: "Desporto" },
];

/* ---------- PRODUTOS ---------- */
const PRODUTOS = [
  {
    id: "polo-pique",
    nome: "Polo Piqué Clássica",
    cat: "basico",
    preco: 14.90,
    precoAntigo: 17.90,
    badge: { texto: "Mais vendido", tom: "blue" },
    desc: "A peça mais procurada do ano letivo. Piqué de algodão respirável que aguenta lavagens diárias sem desbotar.",
    detalhes: [
      ["Tecido", "Piqué 100% algodão penteado, 220 g/m²"],
      ["Acabamento", "Colarinho branco com reforço antidesbotamento"],
      ["Cores", "Azul-marinho · Verde-escola · Bordô"],
      ["Cuidados", "Máquina até 40 °C · Não usar lixívia · Secar à sombra"],
    ],
    img: "assets/img/produtos/polo.jpg",
  },
  {
    id: "camisa-oxford",
    nome: "Camisa Oxford",
    cat: "basico",
    preco: 19.90,
    precoAntigo: null,
    badge: null,
    desc: "Algodão Oxford de fio largo, suave ao toque e quase sem passar. Colarinho com entretela macia que não encurva.",
    detalhes: [
      ["Tecido", "Oxford 100% algodão, fio 80"],
      ["Acabamento", "Easy-care: passa-se em 5 minutos"],
      ["Cores", "Branco · Azul-claro"],
      ["Cuidados", "Máquina até 60 °C · Passar ao contrário"],
    ],
    img: "assets/img/produtos/camisa.jpg",
  },
  {
    id: "sweat-capuz",
    nome: "Sweatshirt com Capuz",
    cat: "exterior",
    preco: 24.90,
    precoAntigo: null,
    badge: { texto: "Novo", tom: "green" },
    desc: "Interior felpado ultra-macio e capuz forrado. A camada perfeita para as manhãs frias do inverno escolar.",
    detalhes: [
      ["Tecido", "Moletão 80% algodão / 20% poliéster reciclado, 320 g/m²"],
      ["Acabamento", "Interior felpado anti-pilling"],
      ["Cores", "Azul-marinho · Cinza-mescla"],
      ["Cuidados", "Máquina até 30 °C · Lavar do avesso"],
    ],
    img: "assets/img/produtos/sweat.jpg",
  },
  {
    id: "cardiga-trico",
    nome: "Cardigã de Tricô",
    cat: "exterior",
    preco: 22.90,
    precoAntigo: null,
    badge: null,
    desc: "Tricô de ponto leve que veste bem por baixo ou por cima. Botões reforçados à mão para aguentar o recreio.",
    detalhes: [
      ["Tecido", "Tricô 60% algodão / 40% acrílico premium"],
      ["Acabamento", "Botões com reforço duplo de costura"],
      ["Cores", "Cinza-mescla · Azul-marinho"],
      ["Cuidados", "Máquina ciclo delicado · Secar na horizontal"],
    ],
    img: "assets/img/produtos/cardiga.jpg",
  },
  {
    id: "sueter-v",
    nome: "Suéter Decote V",
    cat: "exterior",
    preco: 21.90,
    precoAntigo: null,
    badge: null,
    desc: "O clássico de sempre, refeito: gola em V que deixa ver a camisa por baixo e punhos que não cedem.",
    detalhes: [
      ["Tecido", "Tricô 55% algodão / 45% poliéster, 280 g/m²"],
      ["Acabamento", "Punhos e barra em canelado reforçado"],
      ["Cores", "Azul-marinho · Verde-escola"],
      ["Cuidados", "Máquina até 30 °C · Não secar em tambor"],
    ],
    img: "assets/img/produtos/sueter.jpg",
  },
  {
    id: "corta-vento",
    nome: "Casaco Corta-Vento",
    cat: "exterior",
    preco: 29.90,
    precoAntigo: 34.90,
    badge: { texto: "-14%", tom: "green" },
    desc: "Impermeável, corta-vento e com faixas refletoras para a saída da escola no escuro. Dobra-se para dentro da mochila.",
    detalhes: [
      ["Tecido", "Ripstop 100% poliéster reciclado com membrana"],
      ["Acabamento", "Costuras seladas + faixas refletoras 3M"],
      ["Cores", "Azul-marinho refletor"],
      ["Cuidados", "Máquina até 30 °C · Não passar sobre refletoras"],
    ],
    img: "assets/img/produtos/corta-vento.jpg",
  },
  {
    id: "calcas-treino",
    nome: "Calças de Treino",
    cat: "desporto",
    preco: 18.90,
    precoAntigo: null,
    badge: null,
    desc: "Interlock macio com cintura elástica e cordão. Joelhos reforçados para o desgaste real do recreio.",
    detalhes: [
      ["Tecido", "Interlock 65% algodão / 35% poliéster, 300 g/m²"],
      ["Acabamento", "Joelho reforçado em dupla camada"],
      ["Cores", "Azul-marinho"],
      ["Cuidados", "Máquina até 40 °C · Secagem rápida"],
    ],
    img: "assets/img/produtos/calcas.jpg",
  },
  {
    id: "saia-plissada",
    nome: "Saia Plissada Tartan",
    cat: "basico",
    preco: 16.90,
    precoAntigo: null,
    badge: null,
    desc: "Plissado permanente que não desmancha com as lavagens. Cintura elástica suave com folga para crescer.",
    detalhes: [
      ["Tecido", "Poliéster-wool tartan com plissado térmico"],
      ["Acabamento", "Cintura elástica ajustável interior"],
      ["Cores", "Tartan azul/verde · Tartan cinza"],
      ["Cuidados", "Máquina até 30 °C · Não passar"],
    ],
    img: "assets/img/produtos/saia.jpg",
  },
  {
    id: "kit-desporto",
    nome: "Kit de Desporto",
    cat: "desporto",
    preco: 19.90,
    precoAntigo: 23.90,
    badge: { texto: "Pack", tom: "blue" },
    desc: "T-shirt + calções num só pack. Malha técnica que seca em minutos e controla o odor durante a aula de ED. Física.",
    detalhes: [
      ["Tecido", "Malha técnica 100% poliéster respirável"],
      ["Acabamento", "Tratamento anti-odor e secagem rápida"],
      ["Inclui", "T-shirt manga curta + calções"],
      ["Cuidados", "Máquina até 40 °C · Não usar amaciador"],
    ],
    img: "assets/img/produtos/kit-desporto.jpg",
  },
  {
    id: "bata-escolar",
    nome: "Bata Escolar",
    cat: "basico",
    preco: 15.90,
    precoAntigo: null,
    badge: null,
    desc: "Algodão grosso com fecho oculto e rasgos laterais. A proteção certa para as aulas de laboratório e artes.",
    detalhes: [
      ["Tecido", "Drill 100% algodão, 240 g/m²"],
      ["Acabamento", "Fecho oculto + rasgos laterais"],
      ["Cores", "Branco com detalhe azul-marinho"],
      ["Cuidados", "Máquina até 60 °C · Resiste a lixívia diluída"],
    ],
    img: "assets/img/produtos/bata.jpg",
  },
];

/* ---------- TAMANHOS ---------- */
const TAMANHOS = ["4 anos", "6 anos", "8 anos", "10 anos", "12 anos", "14 anos", "16 anos"];

/* ---------- ESCOLAS PARCEIRAS (exemplos — substitua pelas suas) ---------- */
const ESCOLAS = [
  "Colégio Santa Clara",
  "Externato São Miguel",
  "Agrupamento da Lousã",
  "Colégio Novo Horizonte",
  "Instituto D. Dinis",
  "Colégio Aprender",
  "Escola Internacional do Mondego",
];

/* ---------- ESTATÍSTICAS ---------- */
const STATS = [
  { valor: 12, sufixo: "+", label: "anos de experiência" },
  { valor: 40, sufixo: "+", label: "escolas parceiras" },
  { valor: 98, sufixo: "%", label: "de pais satisfeitos" },
  { valor: 150, sufixo: "k", label: "peças entregues" },
];

/* ---------- TESTEMUNHOS (exemplos — substitua pelos seus) ---------- */
const TESTEMUNHOS = [
  {
    texto: "Encomendei para os dois filhos e as peças aguentaram o ano inteiro sem perder a cor nem a forma. O atendimento por WhatsApp foi rápida e simpatissíssimo.",
    nome: "Maria Fernandes",
    cargo: "Mãe de dois alunos · Lousã",
    iniciais: "MF",
    cor: "#0e7a5f",
  },
  {
    texto: "Trabalhamos com a Zerograus há 6 anos. Cumprem sempre os prazos e a qualidade do bordado com o nosso logótipo é impecável. Recomendo a qualquer agrupamento.",
    nome: "Dr. Carlos Mendes",
    cargo: "Diretor · Externato São Miguel",
    iniciais: "CM",
    cor: "#0e5aa7",
  },
  {
    texto: "O guia de tamanhos acertou à primeira — nem uma troca foi necessária. E a troca rápida deu-nos paz total quando o meu filho cresceu a meio do ano.",
    nome: "Ana Rita Costa",
    cargo: "Mãe · Coimbra",
    iniciais: "AC",
    cor: "#8a4b0f",
  },
  {
    texto: "Preço justo, tecido excelente e entrega em uma semana. O kit de desporto do meu filho é a peça que mais aguenta lavagens na máquina.",
    nome: "João Pedro Silva",
    cargo: "Pai · Miranda do Corvo",
    iniciais: "JS",
    cor: "#5b3d8f",
  },
];

/* ---------- FAQ ---------- */
const FAQ = [
  {
    q: "Quanto tempo demora uma encomenda?",
    a: "Peças de catálogo: pronta entrega na nossa loja ou envio em 24–48h. Encomendas com bordado do logótipo da escola: 7 a 10 dias úteis após confirmação da arte.",
  },
  {
    q: "Existe pedido mínimo de peças?",
    a: "Para famílias, não há mínimo — vendemos a partir de 1 peça. Para escolas com logótipo personalizado, o mínimo é de 20 peças por artigo.",
  },
  {
    q: "Posso trocar o tamanho se não servir?",
    a: "Sim. Tem 30 dias para trocas de tamanho gratuitas, desde que a peça esteja sem uso e com etiqueta. Se o seu filho crescer a meio do ano, falamos connosco: trocamos com desconto.",
  },
  {
    q: "Bordam o logótipo da escola?",
    a: "Bordamos ou estampamos o logótipo em qualquer peça. Para escolas parceiras, criamos uma página de encomenda exclusiva com os preços negociados.",
  },
  {
    q: "Que formas de pagamento aceitam?",
    a: "Multibanco, MB WAY, transferência bancária e dinheiro na loja. Para escolas, emitimos fatura com pagamento a 30 dias.",
  },
  {
    q: "Fazem entregas ao domicílio?",
    a: "Entregamos em todo o território nacional (2–4 dias úteis). Na Lousã e arredores, a entrega é gratuita em encomendas acima de 50 €.",
  },
];

/* ---------- ARTIGOS DO BLOG ---------- */
const ARTIGOS = [
  {
    id: "guia-de-tamanhos",
    titulo: "Guia de tamanhos: como acertar à primeira",
    tag: "Guia prático",
    data: "12 Set 2026",
    leitura: "4 min",
    excerpt: "Meça uma única vez, com uma fita métrica e 3 minutos. O método que usamos com 40 escolas para reduzir trocas a menos de 2%.",
    img: "assets/img/produtos/polo.jpg",
    corpo: `
      <p>Escolher o tamanho do uniforme ao longe é o erro mais comum — e o mais caro. Depois de vestirmos milhares de alunos em mais de 40 escolas, percebemos que basta <strong>uma sessão de medição de 3 minutos</strong> para acertar em 98% dos casos. Eis o método.</p>
      <h2>1. Peça altura, não idade</h2>
      <p>A idade é apenas uma referência: duas crianças de 8 anos podem ter 20 cm de diferença de altura. A altura é o dado mais fiável para escolher o tamanho do uniforme. Anote-a de manhã, sem calçado, contra uma parede.</p>
      <h2>2. Confirme com o peito e a cintura</h2>
      <p>Com uma fita métrica flexível, meça:</p>
      <ul>
        <li><strong>Peito</strong> — na parte mais larga, com a fita horizontal e sem apertar.</li>
        <li><strong>Cintura</strong> — na altura do umbigo, sem puxar a barriga.</li>
        <li><strong>Comprimento da manga</strong> — do ombro ao punho, com o braço ligeiramente dobrado.</li>
      </ul>
      <h2>3. A regra dos dois dedos</h2>
      <p>Quando o valor cair entre dois tamanhos, escolha sempre o maior. Regra prática: deve conseguir passar <strong>dois dedos</strong> entre a gola e o pescoço, e a barra da t-shirt deve cobrir o cinto sem o esconder por completo.</p>
      <h2>Tabela de conversão</h2>
      <table>
        <tr><th>Tamanho</th><th>Altura</th><th>Peito</th><th>Cintura</th></tr>
        <tr><td>4 anos</td><td>98–104 cm</td><td>56 cm</td><td>54 cm</td></tr>
        <tr><td>6 anos</td><td>110–116 cm</td><td>60 cm</td><td>56 cm</td></tr>
        <tr><td>8 anos</td><td>122–128 cm</td><td>64 cm</td><td>58 cm</td></tr>
        <tr><td>10 anos</td><td>134–140 cm</td><td>68 cm</td><td>61 cm</td></tr>
        <tr><td>12 anos</td><td>146–152 cm</td><td>74 cm</td><td>64 cm</td></tr>
        <tr><td>14 anos</td><td>158–164 cm</td><td>80 cm</td><td>68 cm</td></tr>
        <tr><td>16 anos</td><td>170–176 cm</td><td>86 cm</td><td>72 cm</td></tr>
      </table>
      <blockquote>Se mesmo assim ficar em dúvida, traga a criança à loja: medimos gratuitamente e garantimos a troca se não servir.</blockquote>
      <p>Guarde as medidas no telemóvel. No próximo ano letivo basta atualizar a altura e repetir a encomenda em dois toques.</p>
    `,
  },
  {
    id: "cuidados-com-o-uniforme",
    titulo: "5 cuidados para o uniforme durar o ano inteiro",
    tag: "Manutenção",
    data: "28 Ago 2026",
    leitura: "3 min",
    excerpt: "Lavar do avesso, dizer não ao amaciador e a regra dos 30 graus. Cinco hábitos que duplicam a vida útil de cada peça.",
    img: "assets/img/produtos/sweat.jpg",
    corpo: `
      <p>Um uniforme bem cuidado dura <strong>o ano letivo inteiro</strong> — por vezes mais do que um filho. Estes são os cinco hábitos que os nossos clientes mais satisfeitos partilham connosco.</p>
      <h2>1. Lave a 30 °C, sempre do avesso</h2>
      <p>90% do desgaste das fibras vem da temperatura e do atrito. A 30 °C as cores mantêm-se vivas e as peças encolhem menos de 1%. Do avesso, o Tambor protege o bordado e os acabamentos.</p>
      <h2>2. Diga não ao amaciador</h2>
      <p>O amaciador deixa uma película que <strong>tapa as fibras técnicas</strong> — é por isso que o kit de desporto deixa de "respirar" e demora mais a secar. Uma vez por mês, lave as peças técnicas só com detergente.</p>
      <h2>3. Seque à sombra, do avesso</h2>
      <p>O sol direto é o inimigo número um do azul-marinho. Estendido à sombra e do avesso, o tecido mantém a cor original durante todo o ano.</p>
      <h2>4. Manche hoje, não amanhã</h2>
      <p>Caneta, tomate e relva saem com água fria e um pouco de detergente líquido aplicado <em>antes</em> de a mancha secar. Água quente fixa manchas de proteína (leite, suor) — evite.</p>
      <h2>5. Rode o guarda-roupa</h2>
      <p>Se possível, tenha duas unidades das peças de uso diário. Alternar reduz o desgaste individual em metade e nenhuma peça "descansa" húmida no armário.</p>
      <blockquote>Peças Zerograus são testadas a 50 ciclos de lavagem antes de entrar no catálogo. Com estes cuidados, superam os 100 sem perder a forma.</blockquote>
    `,
  },
  {
    id: "tecidos-sustentaveis",
    titulo: "Tecidos que respiram: algodão vs. poliéster reciclado",
    tag: "Sustentabilidade",
    data: "10 Ago 2026",
    leitura: "5 min",
    excerpt: "Nem todo o algodão é fresco nem todo o poliéster é quente. Saiba porquê misturamos as duas fibras — e o que ganha o seu filho com isso.",
    img: "assets/img/produtos/cardiga.jpg",
    corpo: `
      <p>"Algodão é melhor para o verão e poliéster para o inverno" — a frase ouve-se em todas as lojas de uniformes. E está quase certa. A verdade está na <strong>mistura das duas fibras</strong>, medida à gramagem certa para cada peça.</p>
      <h2>O que o algodão faz bem</h2>
      <p>O algodão absorve até 27 vezes o seu peso em água, o que o torna o rei do toque macio e da sensação de frescura. Em peças de contacto direto com a pele — polos e camisas — é insubstituível.</p>
      <p>Mas tem um preço: encolhe, amarrota e demora a secar. É aqui que entra a segunda fibra.</p>
      <h2>O que o poliéster reciclado resolve</h2>
      <ul>
        <li><strong>Estabilidade dimensional</strong> — peças mistas encolhem menos de 2% após dezenas de lavagens.</li>
        <li><strong>Secagem rápida</strong> — ideal para kits de desporto e casacos técnicos.</li>
        <li><strong>Durabilidade</strong> — resiste ao atrito dos recreios e joelhos de calças.</li>
      </ul>
      <p>O nosso poliéster vem de <strong>garrafas PET recicladas</strong> certificadas. Cada sweatshirt com capuz que sai da nossa oficina representa cerca de 9 garrafas que não acabaram no oceano.</p>
      <h2>A receita que usamos em cada peça</h2>
      <table>
        <tr><th>Peça</th><th>Mistura</th><th>Porquê</th></tr>
        <tr><td>Polos e camisas</td><td>100% algodão</td><td>Toque e respirabilidade na pele</td></tr>
        <tr><td>Sweats e cardigãs</td><td>80/20 algodão/poliéster</td><td>Macio, mas mantém a forma</td></tr>
        <tr><td>Kits de desporto</td><td>100% poliéster técnico</td><td>Secagem rápida e anti-odor</td></tr>
        <tr><td>Casacos</td><td>100% poliéster ripstop reciclado</td><td>Impermeabilidade e leveza</td></tr>
      </table>
      <blockquote>O uniforme perfeito não é 100% de nada — é a mistura certa para a função certa.</blockquote>
      <p>Na próxima encomenda, pergunte-nos pela ficha técnica de qualquer peça: mostramos gramagem, origem das fibras e certificados sem rodeios.</p>
    `,
  },
];
