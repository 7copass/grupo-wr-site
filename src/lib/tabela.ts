// Tabela oficial de parcelas (Fiat). Fonte: anexo da spec
// docs/specs/2026-11-26-visual-fiat.md. Automóvel e Pesado usam os valores
// exatos da tabela, sem cálculo por fator. Imóvel e Moto não têm tabela oficial.

export type SegmentoId = "automovel" | "imovel" | "moto" | "pesado";

export const SEGMENTOS: { id: SegmentoId; label: string }[] = [
  { id: "automovel", label: "Automóvel" },
  { id: "imovel", label: "Imóvel" },
  { id: "moto", label: "Moto" },
  { id: "pesado", label: "Pesado" },
];

type Parcelas = Record<number, number>; // prazo (meses) -> parcela em R$

// Automóvel: créditos de 50 mil a 90 mil e de 100 mil a 180 mil têm 100x e 80x.
// De 200 mil a 240 mil só existe 100x.
const AUTOMOVEL: Record<number, Parcelas> = {
  50000: { 100: 454.93, 80: 645.32 },
  // Valor segue a tabela do cliente; o padrão de fator indicaria 500.42.
  // Aguardando confirmação do cliente. Não corrigir sem essa confirmação.
  55000: { 100: 550.42, 80: 709.87 },
  60000: { 100: 545.92, 80: 774.38 },
  65000: { 100: 591.41, 80: 838.93 },
  70000: { 100: 636.9, 80: 903.44 },
  75000: { 100: 682.4, 80: 967.99 },
  80000: { 100: 727.89, 80: 1032.5 },
  85000: { 100: 773.38, 80: 1097.06 },
  90000: { 100: 818.87, 80: 1161.57 },
  100000: { 100: 909.86, 80: 1290.63 },
  110000: { 100: 1000.85, 80: 1419.69 },
  120000: { 100: 1091.83, 80: 1548.76 },
  130000: { 100: 1182.82, 80: 1677.82 },
  140000: { 100: 1273.8, 80: 1806.88 },
  150000: { 100: 1364.79, 80: 1935.95 },
  160000: { 100: 1455.78, 80: 2065.01 },
  170000: { 100: 1546.76, 80: 2194.07 },
  180000: { 100: 1637.75, 80: 2323.13 },
  200000: { 100: 2461.52 },
  210000: { 100: 2584.6 },
  220000: { 100: 2707.67 },
  230000: { 100: 2830.75 },
  240000: { 100: 2953.82 },
};

// Pesado: só 100x.
const PESADO: Record<number, Parcelas> = {
  250000: { 100: 3076.9 },
  260000: { 100: 3199.98 },
  270000: { 100: 3323.05 },
  280000: { 100: 3446.13 },
  290000: { 100: 3569.2 },
  300000: { 100: 3692.28 },
  310000: { 100: 3815.36 },
  320000: { 100: 3938.43 },
  330000: { 100: 4061.51 },
  340000: { 100: 4184.58 },
  350000: { 100: 4307.66 },
  360000: { 100: 4430.74 },
  370000: { 100: 4553.81 },
  380000: { 100: 4676.89 },
  390000: { 100: 4799.96 },
  400000: { 100: 4923.04 },
  410000: { 100: 5046.12 },
  420000: { 100: 5169.19 },
  430000: { 100: 5292.27 },
  440000: { 100: 5415.34 },
  450000: { 100: 5538.42 },
  460000: { 100: 5661.5 },
  470000: { 100: 5784.57 },
  480000: { 100: 5907.65 },
  490000: { 100: 6030.72 },
  500000: { 100: 6153.8 },
  510000: { 100: 6276.88 },
  520000: { 100: 6399.95 },
  530000: { 100: 6523.03 },
  540000: { 100: 6646.1 },
  550000: { 100: 6769.18 },
  560000: { 100: 6892.26 },
  570000: { 100: 7015.33 },
  580000: { 100: 7138.41 },
  590000: { 100: 7261.48 },
  600000: { 100: 7384.56 },
  610000: { 100: 7507.64 },
  620000: { 100: 7630.71 },
  630000: { 100: 7753.79 },
  640000: { 100: 7876.86 },
  650000: { 100: 7999.94 },
  660000: { 100: 8123.02 },
  670000: { 100: 8246.09 },
  680000: { 100: 8369.17 },
  690000: { 100: 8492.24 },
};

function passos(inicio: number, fim: number, passo: number): number[] {
  const out: number[] = [];
  for (let v = inicio; v <= fim; v += passo) out.push(v);
  return out;
}

function tabelaDoSegmento(s: SegmentoId): Record<number, Parcelas> | null {
  if (s === "automovel") return AUTOMOVEL;
  if (s === "pesado") return PESADO;
  return null;
}

// Créditos disponíveis, em ordem crescente. Devolve cópia nova a cada chamada.
export function creditos(s: SegmentoId): number[] {
  if (s === "imovel") return passos(100000, 500000, 25000);
  if (s === "moto") return passos(12000, 60000, 4000);
  const tab = tabelaDoSegmento(s);
  if (!tab) return [];
  return Object.keys(tab)
    .map(Number)
    .sort((a, b) => a - b);
}

// Prazos (em meses) para o crédito. [] quando é "a combinar" ou o crédito não existe.
export function prazos(s: SegmentoId, credito: number): number[] {
  const tab = tabelaDoSegmento(s);
  const linha = tab?.[credito];
  if (!linha) return [];
  return Object.keys(linha)
    .map(Number)
    .sort((a, b) => b - a);
}

// Parcela oficial em R$, ou null quando não há tabela, crédito ou prazo.
export function parcelaOficial(
  s: SegmentoId,
  credito: number,
  prazo: number,
): number | null {
  const tab = tabelaDoSegmento(s);
  const valor = tab?.[credito]?.[prazo];
  return valor === undefined ? null : valor;
}

const formatadorBrl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function brl(v: number): string {
  return formatadorBrl.format(v);
}
