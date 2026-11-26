// Ponte entre os botões da página ("Simular Pulse", menu Consórcios...) e o
// simulador: um evento no window, sem estado global nem contexto React.
// Chame apenas no navegador (em manipuladores de evento).

import type { SegmentoId } from "@/lib/tabela";

export const EVENTO_SIMULAR = "wr:simular";

export type Modelo = "Strada" | "Pulse" | "Mobi";

export type PedidoSimulacao = { segmento: SegmentoId; modelo?: Modelo };

/** Avisa o simulador do que o visitante quer simular e rola a tela até ele. */
export function pedirSimulacao(p: PedidoSimulacao): void {
  window.dispatchEvent(
    new CustomEvent<PedidoSimulacao>(EVENTO_SIMULAR, { detail: p }),
  );
  // Sem `behavior`: a rolagem segue o CSS (`scroll-behavior`) da página.
  document.getElementById("simulador")?.scrollIntoView?.({ block: "start" });
}
