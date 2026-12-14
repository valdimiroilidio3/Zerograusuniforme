# Masters de fotografia

Os originais de onde `npm run images` deriva tudo o que a loja serve.

## Regras

- **Um ficheiro por cor**, nomeado `<artigo>--<cor>.webp`; o herói é `hero-01.webp`.
  O nome não é um detalhe: é o que impede uma fotografia de representar outra cor.
  `polo-escolar--branco` só pode ser usado na polo branca.
- **WebP q92**, não PNG. Os PNG originais somavam 18 MB; em WebP ficam em ~2 MB
  sem diferença visível, e `tests/images.test.ts` falha acima de 4 MB.
- **Não editar `public/media/` à mão** — é saída gerada. Alterar um master e
  correr `npm run images` antes de `npm run db:seed`, porque o seed lê o
  `public/media/manifest.json` para saber que ficheiro e que dimensões anexar.

## Direção de arte

Uma luz dura lateral vinda da esquerda, vazio quase negro, um rebordo azul-gelo,
grão fino. O sujeito ocupa o terço direito e os dois terços esquerdos ficam
escuros — é aí que assenta a tipografia do hero. Manter estes parâmetros ao
encomendar fotografia nova; a coerência entre peças é o que faz o catálogo
parecer uma loja e não uma coleção de imagens.

## Cobertura

15 de 40 combinações artigo+cor têm fotografia. As restantes mostram a prancha
técnica da cor certa — nunca a fotografia de outra cor.

| master | artigo | cor |
| --- | --- | --- |
| `hero-01` | herói | — |
| `camisa-manga-curta--branco` | Camisa de Uniforme Manga Curta | branco |
| `camisa-manga-comprida--azul-marinho` | Camisa de Uniforme Manga Comprida | azul-marinho |
| `polo-escolar--branco` | Polo de Uniforme | branco |
| `polo-escolar--azul-marinho` | Polo de Uniforme | azul-marinho |
| `polo-escolar--verde-escola` | Polo de Uniforme | verde-escola |
| `t-shirt-escolar--azul-marinho` | T-shirt de Uniforme | azul-marinho |
| `t-shirt-escolar--cinza-claro` | T-shirt de Uniforme | cinza-claro |
| `calca-de-uniforme--azul-marinho` | Calça de Uniforme | azul-marinho |
| `calca-de-uniforme--preto` | Calça de Uniforme | preto |
| `calca-de-uniforme--caqui` | Calça de Uniforme | caqui |
| `calca-de-fato--cinza-escuro` | Calça de Fato de Uniforme | cinza-escuro |
| `saia-de-uniforme--azul-marinho` | Saia de Uniforme Pregueada | azul-marinho |
| `saia-de-uniforme--xadrez` | Saia de Uniforme Pregueada | xadrez |
| `casaco-de-uniforme--azul-marinho` | Casaco de Uniforme | azul-marinho |
| `colete-de-uniforme--azul-marinho` | Colete de Uniforme | azul-marinho |

**Sem fotografia** — mostram a prancha técnica da cor como imagem principal:
camiseira xadrez, polo manga comprida, blusão de fato, fatos completos, laço,
meias, cinto e boné, e as cores claras/vermelhas de vários artigos.

Para acrescentar: criar o master com o nome `<artigo>--<cor>.webp`, correr
`npm run images` e depois `npm run db:seed -- --force`. Não há lista de slugs
para editar — `scripts/images.mjs` descobre os masters pelo nome do ficheiro, e
um nome mal escrito simplesmente não casa com nenhuma cor.

## Substituir por fotografia real

Não é preciso tocar nestes ficheiros. Carregar a fotografia do artigo em
`/admin` — a imagem carregada passa a ser a principal e a de demonstração fica
para trás. Só se quiseres manter o pipeline de variantes responsivas é que vale
a pena promover a fotografia real a master.
