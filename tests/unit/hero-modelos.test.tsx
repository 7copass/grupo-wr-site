import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Hero from "@/components/Hero";
import Modelos from "@/components/Modelos";
import { IMAGENS } from "@/lib/imagens";
import { EVENTO_SIMULAR } from "@/lib/simulador-eventos";

// Escuta o evento de verdade, como o simulador fará.
let pedidos: unknown[] = [];
const ouvir = (e: Event) => pedidos.push((e as CustomEvent).detail);

beforeEach(() => {
  pedidos = [];
  window.addEventListener(EVENTO_SIMULAR, ouvir);
});

afterEach(() => {
  window.removeEventListener(EVENTO_SIMULAR, ouvir);
  cleanup();
});

describe("Hero", () => {
  it("é a seção escura #topo, com o título e o texto da referência", () => {
    const { container } = render(<Hero />);

    const secao = container.querySelector("section#topo");
    expect(secao?.classList.contains("secao-escura")).toBe(true);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Planeje a compra do seu próximo Fiat",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Compare opções de crédito e parcelas com o Grupo WR.",
      ),
    ).toBeTruthy();
  });

  it('"Simular meu Fiat" pede a simulação de automóvel, sem modelo', () => {
    render(<Hero />);

    const botao = screen.getByRole("button", { name: "Simular meu Fiat" });
    expect(botao.getAttribute("type")).toBe("button");
    expect(botao.classList.contains("btn-red")).toBe(true);
    fireEvent.click(botao);

    expect(pedidos).toStrictEqual([{ segmento: "automovel" }]);
  });

  it('"Ver modelos" é um link para #modelos e não pede simulação', () => {
    render(<Hero />);

    const link = screen.getByRole("link", { name: "Ver modelos" });
    expect(link.getAttribute("href")).toBe("#modelos");
    expect(link.classList.contains("btn-contorno-claro")).toBe(true);
    fireEvent.click(link);

    expect(pedidos).toHaveLength(0);
  });

  it("mostra a foto da Strada com carregamento prioritário", () => {
    render(<Hero />);

    const foto = screen.getByRole("img", { name: IMAGENS.heroStrada.alt });
    expect(foto.getAttribute("loading")).toBe("eager");
    expect(foto.getAttribute("fetchpriority")).toBe("high");
    expect(foto.getAttribute("width")).toBe(String(IMAGENS.heroStrada.width));
    expect(foto.getAttribute("height")).toBe(
      String(IMAGENS.heroStrada.height),
    );
  });

  it("não tem mais o formulário nem os selos antigos", () => {
    const { container } = render(<Hero />);

    expect(container.querySelector("form, input, select, textarea")).toBeNull();
    expect(container.textContent).not.toMatch(
      /sem juros|contemplação|avaliação dos clientes|1 minuto/i,
    );
  });
});

describe("Modelos", () => {
  it("é a seção clara #modelos, com o título centralizado e o risco", () => {
    const { container } = render(<Modelos />);

    const secao = container.querySelector("section#modelos");
    expect(secao?.classList.contains("secao-clara")).toBe(true);
    const titulo = screen.getByRole("heading", {
      level: 2,
      name: "Escolha o Fiat que você quer simular",
    });
    const risco = titulo.nextElementSibling;
    expect(risco?.classList.contains("risco")).toBe(true);
    expect(risco?.classList.contains("mx-auto")).toBe(true);
    expect(risco?.getAttribute("aria-hidden")).toBe("true");
  });

  it("mostra Strada, Pulse e Mobi, nessa ordem", () => {
    render(<Modelos />);

    const nomes = screen
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(nomes).toEqual(["Fiat Strada", "Fiat Pulse", "Fiat Mobi"]);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("cada modelo tem a sua foto, com texto alternativo", () => {
    render(<Modelos />);

    const fotos = screen.getAllByRole("img");
    expect(fotos.map((f) => f.getAttribute("alt"))).toEqual([
      IMAGENS.modeloStrada.alt,
      IMAGENS.modeloPulse.alt,
      IMAGENS.modeloMobi.alt,
    ]);
    expect(fotos[0].getAttribute("src")).toContain("modelo-strada");
    expect(fotos[1].getAttribute("src")).toContain("modelo-pulse");
    expect(fotos[2].getAttribute("src")).toContain("modelo-mobi");
  });

  it.each(["Strada", "Pulse", "Mobi"])(
    '"Simular %s" pede automóvel com esse modelo',
    (modelo) => {
      render(<Modelos />);

      const botao = screen.getByRole("button", { name: `Simular ${modelo}` });
      expect(botao.getAttribute("type")).toBe("button");
      expect(botao.classList.contains("btn-contorno-red")).toBe(true);
      fireEvent.click(botao);

      expect(pedidos).toStrictEqual([{ segmento: "automovel", modelo }]);
    },
  );

  it("não mostra preços nos cards", () => {
    const { container } = render(<Modelos />);

    expect(container.textContent).not.toMatch(/R\$|parcela|\d+[.,]\d{2}/i);
  });
});
