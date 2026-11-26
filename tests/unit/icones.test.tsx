import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as icones from "@/components/icons";
import LeadForm from "@/components/LeadForm";
import Simulator from "@/components/Simulator";
import { SEGMENTOS } from "@/lib/tabela";

afterEach(cleanup);

/** O desenho do ícone, sem o tamanho e a espessura que cada tela escolhe. */
const desenho = (raiz: Element) => raiz.querySelector("svg")!.innerHTML;

describe("ícones", () => {
  it("há um desenho por segmento, todos diferentes", () => {
    const desenhos = SEGMENTOS.map((s) => {
      const Icone = icones.ICONE_DO_SEGMENTO[s.id];
      return desenho(render(<Icone />).container);
    });

    expect(Object.keys(icones.ICONE_DO_SEGMENTO)).toEqual(
      SEGMENTOS.map((s) => s.id),
    );
    expect(new Set(desenhos).size).toBe(SEGMENTOS.length);
  });

  it.each(SEGMENTOS)(
    "o simulador e o formulário final usam o mesmo ícone em $label",
    ({ id, label }) => {
      const Icone = icones.ICONE_DO_SEGMENTO[id];
      const esperado = desenho(render(<Icone />).container);
      cleanup();

      render(
        <>
          <Simulator />
          <LeadForm />
        </>,
      );

      expect(desenho(screen.getByRole("tab", { name: label }))).toBe(esperado);
      const opcao = screen.getByRole("radio", { name: label });
      expect(desenho(opcao.closest("label")!)).toBe(esperado);
      expect(within(opcao.closest("label")!).getByText(label)).toBeTruthy();
    },
  );

  it("não guarda ícones sem uso nem um segundo mapa", () => {
    for (const nome of [
      "IconPercent",
      "IconTrophy",
      "IconArrowRight",
      "IconStar",
      "iconById",
    ]) {
      expect(Object.keys(icones)).not.toContain(nome);
    }
  });

  it("a moto tem duas rodas e carroceria com tanque, não um quadro de bicicleta", () => {
    const Moto = icones.ICONE_DO_SEGMENTO.moto;
    const { container } = render(<Moto />);

    const rodas = [...container.querySelectorAll("circle")];
    expect(rodas).toHaveLength(2);
    expect(rodas[0].getAttribute("cy")).toBe(rodas[1].getAttribute("cy"));
    // O tanque com o banco é uma forma fechada; a bicicleta só tinha tubos.
    const formas = [...container.querySelectorAll("path")].map(
      (p) => p.getAttribute("d")!,
    );
    expect(formas.some((d) => /z\s*$/i.test(d))).toBe(true);
    // Mesmo padrão de traço dos demais.
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg.getAttribute("fill")).toBe("none");
    expect(svg.getAttribute("stroke")).toBe("currentColor");
  });
});
