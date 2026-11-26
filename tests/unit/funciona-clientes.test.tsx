import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Clientes from "@/components/Clientes";
import Steps from "@/components/Steps";
import { IMAGENS } from "@/lib/imagens";

afterEach(cleanup);

describe("Como funciona", () => {
  it("é a seção clara #como-funciona, com o título e o banner", () => {
    const { container } = render(<Steps />);

    const secao = container.querySelector("section#como-funciona");
    expect(secao?.classList.contains("secao-clara")).toBe(true);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Como funciona o consórcio",
    );
    expect(screen.getByAltText(IMAGENS.bannerFuncionamento.alt)).toBeTruthy();
  });

  it("mostra os 3 passos na ordem, numerados e com ícone", () => {
    render(<Steps />);

    const passos = screen.getAllByRole("listitem");
    expect(
      passos.map((p) => within(p).getByRole("heading", { level: 3 }).textContent),
    ).toEqual([
      "Escolha o crédito",
      "Participe do grupo",
      "Use sua carta após a contemplação",
    ]);
    expect(passos.map((p) => p.textContent?.charAt(0))).toEqual(["1", "2", "3"]);
    for (const passo of passos) {
      expect(passo.querySelector("svg")).toBeTruthy();
    }
  });

  it("avisa que a contemplação é por sorteio ou lance", () => {
    render(<Steps />);

    expect(
      screen.getByText(
        "A contemplação acontece por sorteio ou lance, conforme as regras do grupo.",
      ),
    ).toBeTruthy();
  });
});

describe("Clientes", () => {
  it("é a seção clara #clientes, com título, subtítulo e a foto da chave", () => {
    const { container } = render(<Clientes />);

    const secao = container.querySelector("section#clientes");
    expect(secao?.classList.contains("secao-clara")).toBe(true);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Clientes do Grupo WR",
    );
    expect(
      screen.getByText("Histórias de quem conquistou seu Fiat."),
    ).toBeTruthy();
    expect(screen.getByAltText(IMAGENS.chaveFiat.alt)).toBeTruthy();
  });

  it("reserva 3 espaços de foto, cada um com a legenda genérica", () => {
    render(<Clientes />);

    const espacos = screen.getAllByRole("figure");
    expect(espacos).toHaveLength(3);
    for (const espaco of espacos) {
      expect(within(espaco).getByText("Foto do cliente")).toBeTruthy();
      expect(within(espaco).getByText("Nome • Cidade • Modelo")).toBeTruthy();
    }
    expect(
      screen.getByText("Espaço para fotos e depoimentos autorizados."),
    ).toBeTruthy();
  });

  it("não traz depoimento, nome ou cidade inventados", () => {
    const { container } = render(<Clientes />);

    // O texto da seção inteira é só o combinado: qualquer texto extra falha.
    const espaco = "Foto do clienteNome • Cidade • Modelo";
    expect(container.textContent).toBe(
      "Clientes do Grupo WR" +
        "Histórias de quem conquistou seu Fiat." +
        espaco.repeat(3) +
        "Espaço para fotos e depoimentos autorizados.",
    );
    expect(container.querySelector("blockquote")).toBeNull();
  });
});
