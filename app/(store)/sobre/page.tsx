import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight, Crosshair } from "@/components/ui/marks";
import { SITE } from "@/lib/site";
import { STORE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "ZERO GRAUS UNIFORMES: uniformes escolares desenhados e produzidos em Moçambique. Conheça o processo de design, produção e encomenda.",
  alternates: { canonical: "/sobre" },
};

const PRINCIPLES = [
  {
    index: "I",
    title: "Função antes de ornamento",
    body: "Cada peça existe para o dia de aulas: cintura que se ajusta ao crescimento, reforços onde o tecido rompe, cortes que não prendem o movimento.",
  },
  {
    index: "II",
    title: "Produção local",
    body: "Desenho, corte e confecção em Maputo. Isso permite encomendas por turma, ajustes de cor e prazos realistas — sem depender de importações demoradas.",
  },
  {
    index: "III",
    title: "Transparência comercial",
    body: "Referências claras, variantes registadas e preços em MZN. O total que vê é uma estimativa até a loja confirmar stock e entrega.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Escolha",
    body: "Explore o catálogo por categoria, tamanho ou referência. Cada artigo tem ficha com variantes registadas.",
  },
  {
    step: "02",
    title: "Selecção",
    body: "Escolha tamanho e cor. Combinações indisponíveis ficam visivelmente desactivadas — não há surpresas.",
  },
  {
    step: "03",
    title: "Validação",
    body: "O carrinho recalcula preços e disponibilidade no servidor sempre que algo muda. O browser nunca define o preço.",
  },
  {
    step: "04",
    title: "Envio",
    body: "O site prepara uma mensagem com referências, variantes, quantidades, subtotais e total estimado.",
  },
  {
    step: "05",
    title: "Confirmação",
    body: "A loja responde no WhatsApp, confirma disponibilidade, prazo de produção e forma de entrega.",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-24">
      <section className="shell pt-12">
        <p className="label">Marca</p>
        <h1 className="display mt-4 max-w-[18ch] text-[clamp(2.6rem,8vw,6.4rem)]">
          O uniforme de cada dia de aulas
        </h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.85fr]">
          <p className="max-w-[54ch] text-balance text-base leading-relaxed text-mist">
            {STORE.name} {STORE.legalDescriptor} nasceu de uma constatação simples: em Moçambique,
            comprar o uniforme escolar é uma corrida anual contra o início das aulas e as listas das
            escolas. A escolha fica entre roupa genérica, que perde a cor e o corte em poucas
            lavagens, e importações que chegam tarde e nunca têm a cor certa.
          </p>
          <p className="max-w-[54ch] text-base leading-relaxed text-smoke">
            Desenhamos e produzimos localmente, em pequenas séries, com atenção ao detalhe que faz
            diferença ao fim de cem lavagens — e com cada cor da lista descrita como deve ser.
            {" "}{SITE.tagline}
          </p>
        </div>
      </section>

      <section aria-labelledby="principios" className="shell mt-24">
        <h2 id="principios" className="label">
          Princípios
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-sm bg-bone/10 md:grid-cols-3">
          {PRINCIPLES.map((principle) => (
            <article key={principle.index} className="bg-carbon p-8">
              <div className="flex items-start justify-between">
                <span className="display text-3xl text-ice/50">{principle.index}</span>
                <Crosshair className="text-bone/25" />
              </div>
              <h3 className="mt-8 text-lg tracking-[-0.02em] text-bone">{principle.title}</h3>
              <p className="mt-3 text-[0.875rem] leading-relaxed text-smoke">{principle.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="processo" aria-labelledby="processo-title" className="shell mt-24 scroll-mt-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="processo-title" className="label">
              Como encomendar
            </h2>
            <p className="display mt-3 text-[clamp(2rem,4.6vw,3.4rem)]">Cinco passos, sem fricção</p>
          </div>
          <ButtonLink href="/catalogo" size="md">
            Começar pelo catálogo
            <ArrowRight />
          </ButtonLink>
        </div>

        <ol className="mt-10 divide-y divide-bone/[0.08] border-y border-bone/[0.08]">
          {PROCESS_STEPS.map((item) => (
            <li key={item.step} className="grid gap-4 py-7 sm:grid-cols-[80px_1fr_2fr] sm:items-baseline">
              <span className="technical text-[0.6875rem] uppercase tracking-[0.18em] text-ice/70">
                {item.step}
              </span>
              <h3 className="text-base tracking-[-0.015em] text-bone">{item.title}</h3>
              <p className="max-w-[52ch] text-sm leading-relaxed text-smoke">{item.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-sm border border-bone/12 bg-carbon p-6">
          <h3 className="text-base text-bone">O que o site não faz</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-smoke">
            <li>· Não processa pagamentos nem cobra valores.</li>
            <li>· Não envia mensagens automaticamente em seu nome.</li>
            <li>· Não confirma pedidos — essa confirmação é sempre da loja.</li>
            <li>· Não reserva stock até haver confirmação no WhatsApp.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
