# Zerograus — Uniformes Escolares 🎒°

Website profissional multi-página para a **Zerograus Uniformes Escolares** — design de nível premium, 100% estático (funciona em qualquer alojamento), sem dependências de build.

## 🚀 Como publicar

O site é 100% HTML/CSS/JS estático. Pode publicá-lo em qualquer lado:

- **GitHub Pages**: Settings → Pages → Branch `main` → `/ (root)`.
- Netlify / Vercel / Cloudflare Pages: arraste a pasta para o painel.

## 🗂 Estrutura

```
├── index.html          Página inicial
├── produtos.html       Catálogo com filtros, pesquisa e ordenação
├── produto.html        Página de produto (produto.html?id=polo-pique)
├── sobre.html          História e valores
├── blog.html           Blog (listagem)
├── artigo.html         Artigo (artigo.html?id=guia-de-tamanhos)
├── contacto.html       Contactos + formulário + FAQ + mapa
├── orcamento.html      Orçamento em 3 passos (com carrinho)
├── 404.html            Página de erro
├── css/styles.css      Sistema de design completo
├── js/data.js          ⭐ TODOS os dados editáveis
├── js/main.js          Núcleo (navegação, carrinho, animações)
└── js/*.js             Scripts de cada página
```

## ✏️ Como editar (só 1 ficheiro!)

Abra **`js/data.js`** — está tudo lá:

| O quê                      | Onde em `js/data.js`          |
| -------------------------- | ----------------------------- |
| Telefone, WhatsApp, e-mail | `CONFIG.contactos`            |
| Morada e horário           | `CONFIG.contactos`            |
| Redes sociais              | `CONFIG.redes`                |
| Produtos e preços          | `PRODUTOS`                    |
| Tamanhos                   | `TAMANHOS`                    |
| Escolas parceiras          | `ESCOLAS`                     |
| Estatísticas               | `STATS`                       |
| Testemunhos                | `TESTEMUNHOS` (exemplos)      |
| FAQ                        | `FAQ`                         |
| Artigos do blog            | `ARTIGOS`                     |

> ⚠️ Os dados actuais são **exemplos** (telefones, morada, escolas e testemunhos fictícios). Substitua-os pelos seus antes de publicar.

## ✨ Funcionalidades

- Catálogo com filtros por categoria, pesquisa instantânea e ordenação
- Página de produto com seleção de tamanho, quantidade e mini-galeria
- **Carrinho de pedido** persistente (localStorage) com drawer lateral
- **Orçamento em 3 passos** que gera a mensagem pronta para WhatsApp/e-mail
- Formulário de contacto com validação inline
- FAQ em acordeão, testemunhos em slider automático, contadores animados
- Animações suaves de scroll-reveal, menu móvel em ecrã inteiro
- SEO: meta tags, Open Graph, sitemap.xml, robots.txt, favicon SVG
- Acessibilidade: navegação por teclado, ARIA, `prefers-reduced-motion`
- 100% responsivo (telemóvel, tablet, desktop)

## 🖼 Imagens

As imagens em `assets/img/` são ilustrações geradas — substitua pelas fotografias reais dos seus produtos mantendo os mesmos nomes de ficheiro.
