import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Brands from "@/components/Brands";
import Conditions from "@/components/Conditions";
import Faq from "@/components/Faq";
import WhyWR from "@/components/WhyWR";

afterEach(cleanup);

/** Classes do visual escuro anterior, que não funcionam sobre o creme. */
const CLASSE_ANTIGA =
  /^(panel|panel-glow|metal-text|red-text|grain-bg|chrome-divider|eyebrow|field)$|(^|[-:])wr-/;

function classesAntigas(raiz: HTMLElement) {
  return [...raiz.querySelectorAll("*")]
    .flatMap((el) => (el.getAttribute("class") ?? "").split(/\s+/))
    .filter((c) => CLASSE_ANTIGA.test(c));
}

/** Texto visível da seção, com os espaços normalizados. */
function texto(raiz: Element) {
  return (raiz.textContent ?? "").replace(/\s+/g, " ");
}

function secaoDe(container: HTMLElement) {
  const secao = container.firstElementChild as HTMLElement;
  expect(secao.tagName).toBe("SECTION");
  return secao;
}

describe.each([
  { nome: "Conditions", Componente: Conditions, id: "vantagens", tema: "secao-clara" },
  { nome: "WhyWR", Componente: WhyWR, id: "sobre", tema: "secao-clara" },
  { nome: "Brands", Componente: Brands, id: "marcas", tema: "secao-escura" },
  { nome: "Faq", Componente: Faq, id: "faq", tema: "secao-clara" },
])("$nome", ({ Componente, id, tema }) => {
  it(`é a seção #${id} com o tema ${tema}`, () => {
    const { container } = render(<Componente />);
    const secao = secaoDe(container);

    expect(secao.id).toBe(id);
    expect(secao.classList.contains(tema)).toBe(true);
  });

  it("tem um título h2 com o traço vermelho decorativo", () => {
    const { container } = render(<Componente />);

    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    const risco = container.querySelector(".risco");
    expect(risco).not.toBeNull();
    expect(risco?.getAttribute("aria-hidden")).toBe("true");
  });

  it("não usa as classes do visual escuro anterior", () => {
    const { container } = render(<Componente />);

    expect(classesAntigas(container)).toEqual([]);
  });
});

describe("conteúdo publicado de Vantagens", () => {
  it("mantém título, condições, comparação e aviso de pagamento", () => {
    const { container } = render(<Conditions />);

    expect(
      screen.getByRole("heading", { level: 2 }).textContent?.trim(),
    ).toBe("Feitas para você conquistar");

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      "Pague a 1ª parcela como quiser",
      "Carência após contemplação",
      "Use seu FGTS",
      "Sem juros do financiamento",
    ]);

    for (const trecho of [
      "Condições exclusivas",
      "O consórcio é a forma mais inteligente de planejar uma grande compra: você forma uma poupança coletiva, sem os juros de um financiamento, e é contemplado por sorteio ou lance.",
      "Financiamento",
      "Juros altos + entrada",
      "Consórcio Grupo WR",
      "Sem juros + sem entrada",
      "PIX, boleto ou cartão de crédito. Flexibilidade total para começar.",
      "Prazo de carência para você se organizar depois de ser contemplado por lance.",
      "No consórcio de imóveis, utilize o FGTS como lance para acelerar sua contemplação.",
      "Você paga apenas a taxa de administração, muito menor que os juros de um financiamento.",
      "O Grupo WR não autoriza pagamentos a terceiros. Pagamentos são feitos exclusivamente pelos canais oficiais.",
    ]) {
      expect(texto(container)).toContain(trecho);
    }
  });
});

describe("conteúdo publicado de Sobre o Grupo WR", () => {
  it("mantém cada número junto do seu rótulo, na mesma ordem", () => {
    const { container } = render(<WhyWR />);
    const numeros = [...container.querySelectorAll("dl > div")].map((item) => [
      item.querySelector("dd")?.textContent,
      item.querySelector("dt")?.textContent,
    ]);

    expect(numeros).toEqual([
      ["+R$5 mi", "já liberados em crédito"],
      ["+R$50 mi", "em cartas de crédito"],
      ["100%", "digital e transparente"],
      ["8,9/10", "avaliação dos clientes"],
    ]);
  });

  it("mantém o título e os três pilares", () => {
    const { container } = render(<WhyWR />);

    expect(
      screen.getByRole("heading", { level: 2 }).textContent?.trim(),
    ).toBe("Escolha segurança e credibilidade");
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      "Segurança e credibilidade",
      "Atendimento humano",
      "Planejamento de verdade",
    ]);

    for (const trecho of [
      "Por que Grupo WR",
      "Experiência que ajuda a realizar os planos de milhares de pessoas em todo o Brasil. Com a gente, sua jornada é digital e levada a sério.",
      "Operação séria, transparente e acompanhada de perto por especialistas em consórcio.",
      "Um consultor dedicado para te orientar em cada etapa, do primeiro contato à contemplação.",
      "Montamos o plano ideal para o seu momento, sem empurrar parcelas que não cabem no seu bolso.",
    ]) {
      expect(texto(container)).toContain(trecho);
    }
  });
});

describe("marcas parceiras", () => {
  it("mostra Fiat, Volkswagen, Yamaha, Embracon e Âncora nesta ordem", () => {
    render(<Brands />);
    const logos = screen.getAllByRole("img");

    expect(logos.map((img) => img.getAttribute("alt"))).toEqual([
      "Fiat Consórcio",
      "Consórcio Volkswagen com a Embracon",
      "Yamaha Consórcio",
      "Consórcio Embracon",
      "Âncora Consórcios",
    ]);

    const arquivos = ["fiat", "volkswagen", "yamaha", "embracon", "ancora"];
    logos.forEach((img, i) => {
      expect(decodeURIComponent(img.getAttribute("src") ?? "")).toContain(
        `/brands/${arquivos[i]}.png`,
      );
    });
  });

  it("mantém os textos publicados", () => {
    const { container } = render(<Brands />);

    expect(
      screen.getByRole("heading", { level: 2 }).textContent?.trim(),
    ).toBe("Autorizados a trabalhar com as melhores marcas");
    expect(texto(container)).toContain("Marcas parceiras");
    expect(texto(container)).toContain(
      "Representamos administradoras e marcas de referência no mercado de consórcios do Brasil.",
    );
  });
});

describe("acordeão de dúvidas", () => {
  const perguntas = [
    "O que é consórcio?",
    "Qual a diferença entre financiamento e consórcio?",
    "Existe taxa de adesão ou entrada?",
    "O que é carta de crédito?",
    "Como funciona a contemplação?",
    "O que é lance?",
    "E se eu não der lances?",
    "Preciso ter valor de entrada?",
    "Tem análise de crédito para aderir?",
    "Tem chance de eu não ser contemplado?",
  ];

  const botao = (pergunta: string) =>
    screen.getByRole("button", { name: pergunta });

  /** Painel apontado pelo aria-controls do botão da pergunta. */
  function painel(pergunta: string) {
    const id = botao(pergunta).getAttribute("aria-controls");
    const alvo = id ? document.getElementById(id) : null;
    expect(alvo).not.toBeNull();
    return alvo as HTMLElement;
  }

  /** Aberta: anunciada como expandida e resposta exposta. Fechada: o oposto. */
  function esperarAbertas(...abertas: string[]) {
    for (const p of perguntas) {
      const aberta = abertas.includes(p);
      expect([p, botao(p).getAttribute("aria-expanded")]).toEqual([
        p,
        String(aberta),
      ]);
      // `hidden` tira a resposta da tela e da árvore de acessibilidade.
      expect([p, painel(p).hidden]).toEqual([p, !aberta]);
    }
  }

  it("lista as dez perguntas na ordem, cada uma dentro de um h3", () => {
    render(<Faq />);
    const botoes = screen.getAllByRole("button");

    expect(botoes.map((b) => b.textContent)).toEqual(perguntas);
    for (const b of botoes) {
      expect(b.parentElement?.tagName).toBe("H3");
      expect(b.getAttribute("type")).toBe("button");
    }
  });

  it("começa só com a primeira resposta aberta", () => {
    render(<Faq />);

    esperarAbertas("O que é consórcio?");
    expect(painel("O que é consórcio?").textContent).toContain(
      "Consórcio é uma modalidade de compra planejada",
    );
    expect(painel("O que é lance?").textContent).toBe(
      "É uma antecipação de parcelas que você oferece para tentar ser contemplado mais cedo. Quem oferece o maior lance na assembleia é contemplado.",
    );
  });

  it("abre outra pergunta e fecha a anterior", async () => {
    const user = userEvent.setup();
    render(<Faq />);

    await user.click(botao("O que é lance?"));

    esperarAbertas("O que é lance?");
  });

  it("fecha a pergunta aberta ao clicar nela de novo", async () => {
    const user = userEvent.setup();
    render(<Faq />);

    await user.click(botao("O que é consórcio?"));
    esperarAbertas();

    await user.click(botao("O que é consórcio?"));
    esperarAbertas("O que é consórcio?");
  });

  it("funciona pelo teclado, com Enter e Espaço", async () => {
    const user = userEvent.setup();
    render(<Faq />);

    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(botao(perguntas[1]));

    await user.keyboard("{Enter}");
    esperarAbertas(perguntas[1]);

    await user.keyboard(" ");
    esperarAbertas();
  });
});
