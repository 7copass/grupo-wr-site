import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EVENTO_SIMULAR,
  pedirSimulacao,
  type PedidoSimulacao,
} from "@/lib/simulador-eventos";

/** Escuta `wr:simular` no window e devolve os eventos recebidos. */
function escutar() {
  const recebidos: Event[] = [];
  const ouvinte = (e: Event) => recebidos.push(e);
  window.addEventListener("wr:simular", ouvinte);
  return {
    recebidos,
    parar: () => window.removeEventListener("wr:simular", ouvinte),
  };
}

/** Cria o #simulador. O jsdom não tem scrollIntoView, então ele é simulado. */
function montarSimulador() {
  const secao = document.createElement("section");
  secao.id = "simulador";
  const rolar = vi.fn();
  secao.scrollIntoView = rolar;
  document.body.appendChild(secao);
  return rolar;
}

describe("pedirSimulacao", () => {
  let parar = () => {};

  afterEach(() => {
    parar();
    document.body.innerHTML = "";
  });

  it("usa o nome de evento combinado", () => {
    expect(EVENTO_SIMULAR).toBe("wr:simular");
  });

  it("dispara um CustomEvent no window com o pedido em detail", () => {
    const escuta = escutar();
    parar = escuta.parar;
    const pedido: PedidoSimulacao = { segmento: "automovel", modelo: "Pulse" };

    pedirSimulacao(pedido);

    expect(escuta.recebidos).toHaveLength(1);
    expect(escuta.recebidos[0]).toBeInstanceOf(CustomEvent);
    expect((escuta.recebidos[0] as CustomEvent).detail).toEqual(pedido);
  });

  it("aceita pedido sem modelo", () => {
    const escuta = escutar();
    parar = escuta.parar;

    pedirSimulacao({ segmento: "imovel" });

    expect((escuta.recebidos[0] as CustomEvent).detail).toStrictEqual({
      segmento: "imovel",
    });
  });

  it("rola a tela até o #simulador", () => {
    const rolar = montarSimulador();

    pedirSimulacao({ segmento: "moto" });

    expect(rolar).toHaveBeenCalledTimes(1);
    expect(rolar).toHaveBeenCalledWith({ block: "start" });
  });

  it("não quebra, e ainda avisa, quando o #simulador não existe", () => {
    const escuta = escutar();
    parar = escuta.parar;

    expect(() => pedirSimulacao({ segmento: "pesado" })).not.toThrow();
    expect(escuta.recebidos).toHaveLength(1);
  });

  it("não quebra quando o ambiente não oferece scrollIntoView", () => {
    const secao = document.createElement("section");
    secao.id = "simulador";
    Object.defineProperty(secao, "scrollIntoView", { value: undefined });
    document.body.appendChild(secao);

    expect(() => pedirSimulacao({ segmento: "automovel" })).not.toThrow();
  });
});
