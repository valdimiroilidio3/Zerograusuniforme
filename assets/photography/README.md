# Masters de fotografia

Os originais de onde `npm run images` deriva tudo o que a loja serve.

## Regras

- **Um ficheiro por artigo**, nomeado `p-<peça>.webp`; o herói é `hero-01.webp`.
- **WebP q92**, não PNG. Os PNG originais somavam 18 MB; em WebP ficam em 1,2 MB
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

Com master:

| master | artigo |
| --- | --- |
| `hero-01` | herói |
| `p-shirt-long` | Camisa Operacional Manga Longa |
| `p-shirt-short` | Camisa Operacional Manga Curta |
| `p-shirt-linen` | Camisa Manga Curta Linho |
| `p-polo` | Polo de Serviço |
| `p-polo-tech` | Polo Técnica |
| `p-cargo` | Calça Cargo Operacional |
| `p-trousers-straight` | Calça de Serviço Recta |
| `p-apron` | Avental de Cozinha |
| `p-jacket-op` | Blusão Operacional |

**Sem master** — mostram a prancha técnica como imagem principal:

- `p-bata` — Bata de Actuação (ZG-BAT-09)
- `p-hoodie` — Blusão Com Capuz (ZG-BCP-08)
- `p-cap` — Boné de Serviço (ZG-BON-11)
- `p-bag` — Saco de Serviço (ZG-SSV-12)
- `p-tshirt` — T-shirt Base de Uniforme (ZG-TSR-13)

Para acrescentar: criar o master com o nome acima, registá-lo em
`PRODUCT_MASTERS` dentro de `scripts/images.mjs`, correr `npm run images` e
depois `npm run db:seed -- --force`.

## Substituir por fotografia real

Não é preciso tocar nestes ficheiros. Carregar a fotografia do artigo em
`/admin` — a imagem carregada passa a ser a principal e a de demonstração fica
para trás. Só se quiseres manter o pipeline de variantes responsivas é que vale
a pena promover a fotografia real a master.
