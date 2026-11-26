import { describe, expect, it } from "vitest";
import {
  SEGMENTOS,
  brl,
  creditos,
  parcelaOficial,
  prazos,
} from "@/lib/tabela";

// Cópia digitada a partir do "Anexo: tabela oficial Fiat" da spec
// (docs/specs/2026-11-26-visual-fiat.md). Não gerar estes valores por fator.

// Automóvel: [crédito, parcela 100x, parcela 80x | null]
const AUTOMOVEL: [number, number, number | null][] = [
  [50000, 454.93, 645.32],
  [55000, 550.42, 709.87],
  [60000, 545.92, 774.38],
  [65000, 591.41, 838.93],
  [70000, 636.9, 903.44],
  [75000, 682.4, 967.99],
  [80000, 727.89, 1032.5],
  [85000, 773.38, 1097.06],
  [90000, 818.87, 1161.57],
  [100000, 909.86, 1290.63],
  [110000, 1000.85, 1419.69],
  [120000, 1091.83, 1548.76],
  [130000, 1182.82, 1677.82],
  [140000, 1273.8, 1806.88],
  [150000, 1364.79, 1935.95],
  [160000, 1455.78, 2065.01],
  [170000, 1546.76, 2194.07],
  [180000, 1637.75, 2323.13],
  [200000, 2461.52, null],
  [210000, 2584.6, null],
  [220000, 2707.67, null],
  [230000, 2830.75, null],
  [240000, 2953.82, null],
];

// Pesado: [crédito, parcela 100x]
const PESADO: [number, number][] = [
  [250000, 3076.9],
  [260000, 3199.98],
  [270000, 3323.05],
  [280000, 3446.13],
  [290000, 3569.2],
  [300000, 3692.28],
  [310000, 3815.36],
  [320000, 3938.43],
  [330000, 4061.51],
  [340000, 4184.58],
  [350000, 4307.66],
  [360000, 4430.74],
  [370000, 4553.81],
  [380000, 4676.89],
  [390000, 4799.96],
  [400000, 4923.04],
  [410000, 5046.12],
  [420000, 5169.19],
  [430000, 5292.27],
  [440000, 5415.34],
  [450000, 5538.42],
  [460000, 5661.5],
  [470000, 5784.57],
  [480000, 5907.65],
  [490000, 6030.72],
  [500000, 6153.8],
  [510000, 6276.88],
  [520000, 6399.95],
  [530000, 6523.03],
  [540000, 6646.1],
  [550000, 6769.18],
  [560000, 6892.26],
  [570000, 7015.33],
  [580000, 7138.41],
  [590000, 7261.48],
  [600000, 7384.56],
  [610000, 7507.64],
  [620000, 7630.71],
  [630000, 7753.79],
  [640000, 7876.86],
  [650000, 7999.94],
  [660000, 8123.02],
  [670000, 8246.09],
  [680000, 8369.17],
  [690000, 8492.24],
];

describe("SEGMENTOS", () => {
  it("lista os 4 segmentos na ordem Automóvel, Imóvel, Moto, Pesado", () => {
    expect(SEGMENTOS).toEqual([
      { id: "automovel", label: "Automóvel" },
      { id: "imovel", label: "Imóvel" },
      { id: "moto", label: "Moto" },
      { id: "pesado", label: "Pesado" },
    ]);
  });
});

describe("tabela oficial Automóvel", () => {
  it("tem 23 créditos, em ordem crescente, copiados do anexo", () => {
    const cs = creditos("automovel");
    expect(cs).toHaveLength(23);
    expect(cs).toEqual(AUTOMOVEL.map(([c]) => c));
    expect([...cs].sort((a, b) => a - b)).toEqual(cs);
  });

  it.each(AUTOMOVEL)("crédito %i: 100x confere com o anexo", (credito, p100) => {
    expect(parcelaOficial("automovel", credito, 100)).toBe(p100);
  });

  it.each(AUTOMOVEL.filter(([, , p80]) => p80 !== null))(
    "crédito %i: 80x confere com o anexo",
    (credito, _p100, p80) => {
      expect(parcelaOficial("automovel", credito, 80)).toBe(p80);
    },
  );

  it("usa 550.42 para 55000 em 100x (valor da tabela do cliente)", () => {
    // O padrão de fator indicaria 500.42; aguardando confirmação do cliente.
    expect(parcelaOficial("automovel", 55000, 100)).toBe(550.42);
  });

  it.each(AUTOMOVEL)("crédito %i: prazos", (credito, _p100, p80) => {
    expect(prazos("automovel", credito)).toEqual(
      p80 === null ? [100] : [100, 80],
    );
  });

  it.each([200000, 210000, 220000, 230000, 240000])(
    "crédito %i só tem 100x (80x é null)",
    (credito) => {
      expect(prazos("automovel", credito)).toEqual([100]);
      expect(parcelaOficial("automovel", credito, 80)).toBeNull();
    },
  );
});

describe("tabela oficial Pesado", () => {
  it("tem 45 créditos, em ordem crescente, de 250 mil a 690 mil", () => {
    const cs = creditos("pesado");
    expect(cs).toHaveLength(45);
    expect(cs).toEqual(PESADO.map(([c]) => c));
    expect([...cs].sort((a, b) => a - b)).toEqual(cs);
  });

  it.each(PESADO)("crédito %i: 100x confere com o anexo", (credito, p100) => {
    expect(parcelaOficial("pesado", credito, 100)).toBe(p100);
    expect(prazos("pesado", credito)).toEqual([100]);
  });
});

describe("Imóvel e Moto (sem tabela oficial)", () => {
  it("Imóvel: 100 mil a 500 mil de 25 em 25 mil, sem prazo nem parcela", () => {
    const cs = creditos("imovel");
    expect(cs).toHaveLength(17);
    expect(cs[0]).toBe(100000);
    expect(cs[cs.length - 1]).toBe(500000);
    expect(cs.every((c, i) => i === 0 || c - cs[i - 1] === 25000)).toBe(true);
    expect(prazos("imovel", 100000)).toEqual([]);
    expect(parcelaOficial("imovel", 100000, 100)).toBeNull();
  });

  it("Moto: 12 mil a 60 mil de 4 em 4 mil, sem prazo nem parcela", () => {
    const cs = creditos("moto");
    expect(cs).toHaveLength(13);
    expect(cs[0]).toBe(12000);
    expect(cs[cs.length - 1]).toBe(60000);
    expect(cs.every((c, i) => i === 0 || c - cs[i - 1] === 4000)).toBe(true);
    expect(prazos("moto", 12000)).toEqual([]);
    expect(parcelaOficial("moto", 12000, 100)).toBeNull();
  });
});

describe("entradas inválidas", () => {
  it("crédito inexistente devolve [] em prazos e null em parcela", () => {
    expect(prazos("automovel", 123)).toEqual([]);
    expect(parcelaOficial("automovel", 123, 100)).toBeNull();
    expect(prazos("pesado", 200000)).toEqual([]);
    expect(parcelaOficial("pesado", 200000, 100)).toBeNull();
  });

  it("prazo inexistente devolve null", () => {
    expect(parcelaOficial("automovel", 55000, 60)).toBeNull();
    expect(parcelaOficial("pesado", 250000, 80)).toBeNull();
  });

  it("não lança erro com valores fora de faixa ou NaN", () => {
    expect(() => prazos("automovel", -1)).not.toThrow();
    expect(() => parcelaOficial("pesado", NaN, 100)).not.toThrow();
    expect(parcelaOficial("pesado", NaN, 100)).toBeNull();
    expect(prazos("automovel", 0)).toEqual([]);
  });
});

describe("creditos devolve cópia nova", () => {
  it("alterar o array devolvido não afeta a próxima chamada", () => {
    const primeira = creditos("moto");
    primeira.push(999999);
    primeira.reverse();
    const segunda = creditos("moto");
    expect(segunda).toHaveLength(13);
    expect(segunda[0]).toBe(12000);
  });
});

describe("brl", () => {
  it("formata em pt-BR com R$ e duas casas", () => {
    expect(brl(550.42).replace(/\s/g, " ")).toBe("R$ 550,42");
    expect(brl(2953.82).replace(/\s/g, " ")).toBe("R$ 2.953,82");
  });
});
