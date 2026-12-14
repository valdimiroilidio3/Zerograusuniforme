# Masters de fotografia

Os originais de onde `npm run images` deriva tudo o que a loja serve.

## Regras

- **Um ficheiro por cor**, nomeado `<artigo>--<cor>.webp`; o herói é `hero-01.webp`.
  O nome não é um detalhe: é o que impede uma fotografia de representar outra cor.
  `polo-escolar--branco` só pode ser usado na polo branca.
- **WebP otimizado**, não PNG. Os masters em WebP ficam em ~3,2 MB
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

33 de 40 combinações artigo+cor têm fotografia gerada. As restantes mostram a
prancha técnica da cor certa — nunca a fotografia de outra cor. Os nomes dos
ficheiros nesta pasta são a lista atual de masters; os três `hero-0*.webp` são
para a página inicial, não contam como fotografias de artigo.

**Sem fotografia:** laço xadrez; meias branco e azul-marinho; cinto preto e
caqui; boné azul-marinho e verde-escola.

Para acrescentar: criar o master com o nome `<artigo>--<cor>.webp`, correr
`npm run images` e depois `npm run db:seed -- --force`. Não há lista de slugs
para editar — `scripts/images.mjs` descobre os masters pelo nome do ficheiro, e
um nome mal escrito simplesmente não casa com nenhuma cor.

## Substituir por fotografia real

Não é preciso tocar nestes ficheiros. Carregar a fotografia do artigo em
`/admin` — a imagem carregada passa a ser a principal e a de demonstração fica
para trás. Só se quiseres manter o pipeline de variantes responsivas é que vale
a pena promover a fotografia real a master.
