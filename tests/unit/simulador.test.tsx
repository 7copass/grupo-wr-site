import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Simulator from "@/components/Simulator";
import { enviarLead, mascaraTelefone, type ResultadoEnvio } from "@/lib/enviar-lead";
import { IMAGENS } from "@/lib/imagens";
import { pedirSimulacao, type PedidoSimulacao } from "@/lib/simulador-eventos";
import { whatsappLink } from "@/lib/site";
import { brl, creditos, SEGMENTOS } from "@/lib/tabela";

// O envio real é de outra peça: aqui nada sai pela rede.
vi.mock("@/lib/enviar-lead", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/enviar-lead")>()),
  enviarLead: vi.fn(),
  mascaraTelefone: vi.fn(),
}));

/** Máscara reconhecível, só para provar que o campo passa por ela. */
const mascaraDeTeste = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};

beforeEach(() => {
  vi.mocked(enviarLead).mockReset().mockResolvedValue("entregue");
  vi.mocked(mascaraTelefone).mockReset().mockImplementation(mascaraDeTeste);
});

afterEach(cleanup);

function montar() {
  const user = userEvent.setup();
  const tela = render(<Simulator />);
  return { user, ...tela };
}

const aba = (nome: string) => screen.getByRole("tab", { name: nome });
const campoCredito = () =>
  screen.getByRole<HTMLSelectElement>("combobox", { name: "Valor da carta" });
const campoPrazo = () =>
  screen.getByRole<HTMLSelectElement>("combobox", { name: "Prazo do plano" });
const botaoSimular = () => screen.getByRole("button", { name: "Simular agora" });
const resultado = () =>
  screen.getByRole("status", { name: "Resultado da simulação" });
const campoNome = () => screen.queryByRole<HTMLInputElement>("textbox", { name: "Nome" });
const campoTelefone = () =>
  screen.queryByRole<HTMLInputElement>("textbox", { name: "WhatsApp" });
const botaoEnviar = () =>
  screen.getByRole<HTMLButtonElement>("button", {
    name: /quero ser atendido|enviando|tentar enviar novamente/i,
  });
const linkWhatsApp = () =>
  screen.queryByRole("link", { name: "Abrir conversa no WhatsApp" });

const opcoes = (select: HTMLSelectElement) =>
  Array.from(select.options).map((o) => o.textContent);

/** O visitante clica em "Simular Pulse", no menu Consórcios etc. */
function pedir(p: PedidoSimulacao) {
  act(() => pedirSimulacao(p));
}

async function simular(user: UserEvent, credito: number, prazo?: number) {
  await user.selectOptions(campoCredito(), String(credito));
  if (prazo !== undefined) {
    await user.selectOptions(campoPrazo(), String(prazo));
  }
  await user.click(botaoSimular());
}

async function preencher(
  user: UserEvent,
  nome = "Maria Souza",
  telefone = "93984009798",
) {
  await user.type(campoNome()!, nome);
  await user.type(campoTelefone()!, telefone);
}

/** Envio que só termina quando o teste mandar. */
function envioPendente() {
  let terminar!: (r: ResultadoEnvio) => void;
  vi.mocked(enviarLead).mockImplementation(
    () => new Promise<ResultadoEnvio>((resolve) => (terminar = resolve)),
  );
  return (r: ResultadoEnvio) => act(async () => terminar(r));
}

describe("Simulador: estado inicial", () => {
  it("é a seção escura #simulador, com o título da referência e o risco", () => {
    const { container } = montar();

    const secao = container.querySelector("section#simulador");
    expect(secao?.classList.contains("secao-escura")).toBe(true);
    const titulo = screen.getByRole("heading", {
      level: 2,
      name: "Simule sua carta de crédito",
    });
    expect(titulo.querySelector("br")).toBeTruthy();
    expect(titulo.nextElementSibling?.classList.contains("risco")).toBe(true);
    expect(titulo.nextElementSibling?.getAttribute("aria-hidden")).toBe("true");
  });

  it("tem as quatro abas em ordem, com ícones e Automóvel marcado", () => {
    montar();

    const abas = screen.getAllByRole("tab");
    expect(abas.map((a) => a.textContent)).toEqual(SEGMENTOS.map((s) => s.label));
    expect(abas.map((a) => a.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
      "false",
      "false",
    ]);
    for (const a of abas) {
      expect(a.getAttribute("type")).toBe("button");
      expect(a.querySelector("svg")).toBeTruthy();
    }
    expect(abas[0].className).toContain("bg-fiat");
    expect(abas[1].className).not.toContain("bg-fiat");
  });

  it("mostra as duas listas nas opções iniciais, com o prazo bloqueado", () => {
    montar();

    expect(campoCredito().value).toBe("");
    expect(campoCredito().options[0].textContent).toBe("Selecione o crédito");
    expect(campoCredito().options[0].disabled).toBe(true);
    expect(campoPrazo().value).toBe("");
    expect(opcoes(campoPrazo())).toEqual(["Selecione o prazo"]);
    expect(campoPrazo().options[0].disabled).toBe(true);
    expect(campoPrazo().disabled).toBe(true);
    expect(botaoSimular().getAttribute("type")).toBe("submit");
  });

  it("não mostra resultado nem pede dados antes de simular", () => {
    montar();

    expect(resultado().textContent).toBe("");
    expect(resultado().getAttribute("aria-live")).toBe("polite");
    expect(campoNome()).toBeNull();
    expect(campoTelefone()).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(/^Modelo:/)).toBeNull();
  });

  it("mostra a foto da Strada", () => {
    montar();

    const foto = screen.getByRole("img", { name: IMAGENS.simuladorStrada.alt });
    expect(foto.getAttribute("src")).toContain("simulador-strada");
    expect(foto.getAttribute("width")).toBe(String(IMAGENS.simuladorStrada.width));
  });

  it("não tem mais o controle deslizante nem os cards antigos", () => {
    const { container } = montar();

    expect(container.querySelector('input[type="range"]')).toBeNull();
    expect(container.textContent).not.toMatch(
      /quero esta carta|sem juros|parcela de/i,
    );
  });
});

describe("Simulador: crédito e prazo", () => {
  it.each(SEGMENTOS)(
    "a aba $label lista os créditos da tabela",
    async ({ id, label }) => {
      const { user } = montar();
      await user.click(aba(label));

      expect(opcoes(campoCredito())).toEqual([
        "Selecione o crédito",
        ...creditos(id).map(brl),
      ]);
    },
  );

  it("com dois prazos, a pessoa escolhe", async () => {
    const { user } = montar();
    await user.selectOptions(campoCredito(), "100000");

    expect(campoPrazo().disabled).toBe(false);
    expect(campoPrazo().value).toBe("");
    expect(opcoes(campoPrazo())).toEqual([
      "Selecione o prazo",
      "100 meses",
      "80 meses",
    ]);
  });

  it("com um só prazo, ele já vem escolhido", async () => {
    const { user } = montar();
    await user.selectOptions(campoCredito(), "200000");

    expect(campoPrazo().value).toBe("100");
    expect(opcoes(campoPrazo())).toEqual(["Selecione o prazo", "100 meses"]);

    await user.click(aba("Pesado"));
    await user.selectOptions(campoCredito(), "250000");
    expect(campoPrazo().value).toBe("100");
  });

  it("trocar o crédito não carrega um prazo escolhido para outro valor", async () => {
    const { user } = montar();
    await user.selectOptions(campoCredito(), "100000");
    await user.selectOptions(campoPrazo(), "80");
    await user.selectOptions(campoCredito(), "110000");

    expect(campoPrazo().value).toBe("");
  });

  it.each(["Imóvel", "Moto"])(
    "%s: prazo bloqueado, a combinar com o consultor",
    async (nome) => {
      const { user } = montar();
      await user.click(aba(nome));

      expect(campoPrazo().disabled).toBe(true);
      expect(opcoes(campoPrazo())).toEqual(["A combinar com o consultor"]);

      await user.selectOptions(campoCredito(), campoCredito().options[1].value);
      expect(campoPrazo().disabled).toBe(true);
      expect(opcoes(campoPrazo())).toEqual(["A combinar com o consultor"]);
    },
  );
});

describe("Simulador: abas", () => {
  it("trocar de aba limpa crédito, prazo e resultado", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    expect(resultado().textContent).not.toBe("");

    await user.click(aba("Pesado"));

    expect(aba("Pesado").getAttribute("aria-selected")).toBe("true");
    expect(aba("Automóvel").getAttribute("aria-selected")).toBe("false");
    expect(campoCredito().value).toBe("");
    expect(campoPrazo().value).toBe("");
    expect(resultado().textContent).toBe("");
    expect(campoNome()).toBeNull();

    await user.click(aba("Automóvel"));
    expect(campoCredito().value).toBe("");
    expect(resultado().textContent).toBe("");
  });

  it("clicar na aba já marcada não apaga nada", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);

    await user.click(aba("Automóvel"));

    expect(campoCredito().value).toBe("100000");
    expect(campoPrazo().value).toBe("80");
    expect(campoNome()).toBeTruthy();
  });

  it("navega pelas setas, Home e End", async () => {
    const { user } = montar();
    expect(screen.getAllByRole("tab").map((a) => a.tabIndex)).toEqual([
      0, -1, -1, -1,
    ]);

    aba("Automóvel").focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(aba("Imóvel"));
    expect(aba("Imóvel").getAttribute("aria-selected")).toBe("true");
    expect(aba("Imóvel").tabIndex).toBe(0);
    expect(aba("Automóvel").tabIndex).toBe(-1);

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(document.activeElement).toBe(aba("Pesado"));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(aba("Automóvel"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(aba("Pesado"));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(aba("Automóvel"));
  });

  it("liga as abas ao painel", async () => {
    const { user } = montar();
    await user.click(aba("Moto"));

    const painel = screen.getByRole("tabpanel", { name: "Moto" });
    expect(aba("Moto").getAttribute("aria-controls")).toBe(painel.id);
    expect(painel.contains(campoCredito())).toBe(true);
  });
});

describe("Simulador: pedido vindo da página", () => {
  it("marca o segmento pedido", () => {
    montar();
    pedir({ segmento: "pesado" });

    expect(aba("Pesado").getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText(/^Modelo:/)).toBeNull();
  });

  it("volta para Automóvel e mostra o modelo", async () => {
    const { user } = montar();
    await user.click(aba("Imóvel"));

    pedir({ segmento: "automovel", modelo: "Pulse" });

    expect(aba("Automóvel").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Modelo: Pulse")).toBeTruthy();
  });

  it("deixa remover o modelo e leva o foco ao valor da carta", async () => {
    const { user } = montar();
    pedir({ segmento: "automovel", modelo: "Strada" });

    await user.click(
      screen.getByRole("button", { name: "Remover modelo Strada" }),
    );

    expect(screen.queryByText(/^Modelo:/)).toBeNull();
    expect(document.activeElement).toBe(campoCredito());
  });

  it("sair de Automóvel apaga o modelo de vez", async () => {
    const { user } = montar();
    pedir({ segmento: "automovel", modelo: "Mobi" });

    await user.click(aba("Moto"));
    expect(screen.queryByText(/^Modelo:/)).toBeNull();
    await user.click(aba("Automóvel"));
    expect(screen.queryByText(/^Modelo:/)).toBeNull();
  });

  it("um novo modelo mantém crédito e prazo, mas esconde o resultado", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);

    pedir({ segmento: "automovel", modelo: "Pulse" });

    expect(campoCredito().value).toBe("100000");
    expect(campoPrazo().value).toBe("80");
    expect(resultado().textContent).toBe("");
    expect(campoNome()).toBeNull();
  });

  it("um pedido para outro segmento limpa a escolha anterior", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);

    pedir({ segmento: "pesado" });

    expect(campoCredito().value).toBe("");
    expect(resultado().textContent).toBe("");
  });

  it("ignora pedido sem segmento válido e modelo fora de Automóvel", () => {
    montar();

    act(() => {
      window.dispatchEvent(new CustomEvent("wr:simular"));
      window.dispatchEvent(
        new CustomEvent("wr:simular", { detail: { segmento: "barco" } }),
      );
    });
    expect(aba("Automóvel").getAttribute("aria-selected")).toBe("true");

    pedir({ segmento: "moto", modelo: "Pulse" });
    expect(aba("Moto").getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText(/^Modelo:/)).toBeNull();

    pedir({
      segmento: "automovel",
      modelo: "Uno" as PedidoSimulacao["modelo"],
    });
    expect(screen.queryByText(/^Modelo:/)).toBeNull();
  });

  it("para de escutar quando sai da tela", () => {
    const remover = vi.spyOn(window, "removeEventListener");
    const { unmount } = montar();

    unmount();

    expect(remover).toHaveBeenCalledWith("wr:simular", expect.any(Function));
  });
});

describe("Simulador: campos exigidos", () => {
  function conferirAviso(campo: HTMLElement, texto: string) {
    const avisos = screen.getAllByRole("alert");
    expect(avisos).toHaveLength(1);
    expect(avisos[0].textContent).toBe(texto);
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(campo.getAttribute("aria-describedby")).toBe(avisos[0].id);
    expect(document.activeElement).toBe(campo);
    expect(resultado().textContent).toBe("");
    expect(campoNome()).toBeNull();
  }

  it("sem crédito, avisa e leva o foco ao valor da carta", async () => {
    const { user } = montar();
    await user.click(botaoSimular());

    conferirAviso(campoCredito(), "Selecione o valor da carta.");
  });

  it("sem prazo, avisa e leva o foco ao prazo", async () => {
    const { user } = montar();
    await user.selectOptions(campoCredito(), "100000");
    await user.click(botaoSimular());

    conferirAviso(campoPrazo(), "Selecione o prazo do plano.");
    expect(campoCredito().getAttribute("aria-invalid")).toBeNull();
  });

  it("Imóvel exige o crédito, mas não o prazo", async () => {
    const { user } = montar();
    await user.click(aba("Imóvel"));
    await user.click(botaoSimular());
    conferirAviso(campoCredito(), "Selecione o valor da carta.");

    await simular(user, 100000);

    expect(screen.queryByRole("alert")).toBeNull();
    expect(resultado().textContent).not.toBe("");
  });

  it("o aviso some ao escolher o campo ou trocar de aba", async () => {
    const { user } = montar();
    await user.click(botaoSimular());
    await user.selectOptions(campoCredito(), "100000");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(campoCredito().getAttribute("aria-invalid")).toBeNull();

    await user.click(botaoSimular());
    await user.selectOptions(campoPrazo(), "100");
    expect(screen.queryByRole("alert")).toBeNull();

    await user.click(aba("Moto"));
    await user.click(botaoSimular());
    await user.click(aba("Pesado"));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("Simulador: resultado", () => {
  it.each([
    ["Automóvel", 100000, 80, 1290.63],
    ["Automóvel", 100000, 100, 909.86],
    ["Automóvel", 55000, 100, 550.42],
    ["Pesado", 250000, 100, 3076.9],
  ])(
    "%s de %d em %d meses: parcela exata da tabela",
    async (nome, credito, prazo, parcela) => {
      const { user } = montar();
      await user.click(aba(nome));
      await simular(user, credito, prazo);

      const itens = within(resultado())
        .getAllByRole("definition")
        .map((d) => d.textContent);
      expect(itens).toEqual([brl(credito), `${prazo} meses`, brl(parcela)]);
      expect(resultado().textContent).toMatch(
        /sujeitos a análise e às condições do grupo/,
      );
    },
  );

  it.each([
    ["Imóvel", 125000],
    ["Moto", 16000],
  ])("%s: parcela sob consulta, sem citar tabela", async (nome, credito) => {
    // O leitor de tela lê rótulo e valor juntos: "Parcela" não pode se repetir.
    const { user, container } = montar();
    await user.click(aba(nome));
    await simular(user, credito);

    const itens = within(resultado())
      .getAllByRole("definition")
      .map((d) => d.textContent);
    expect(itens).toEqual([
      brl(credito),
      "A combinar com o consultor",
      "Sob consulta",
    ]);
    const rotulos = within(resultado())
      .getAllByRole("term")
      .map((t) => t.textContent);
    expect(rotulos).toEqual(["Crédito", "Prazo", "Parcela"]);
    expect(resultado().textContent).not.toContain("Parcela sob consulta");
    expect(resultado().textContent).toMatch(/sujeitos a análise/);
    expect(container.textContent).not.toMatch(/tabela vigente/i);
  });

  it("pede nome e WhatsApp, com aviso de contato", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);

    const nome = campoNome()!;
    expect(nome.getAttribute("autocomplete")).toBe("name");
    const telefone = campoTelefone()!;
    expect(telefone.getAttribute("autocomplete")).toBe("tel-national");
    expect(telefone.getAttribute("inputmode")).toBe("tel");
    expect(telefone.getAttribute("type")).toBe("tel");
    expect(
      screen.getByText(/você concorda em ser contatado pelo Grupo WR/),
    ).toBeTruthy();
    expect(resultado().contains(nome)).toBe(false);
  });

  it("o WhatsApp passa pela máscara", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);

    await user.type(campoTelefone()!, "93984009798");

    expect(mascaraTelefone).toHaveBeenCalled();
    expect(campoTelefone()!.value).toBe("(93) 984009798");
  });

  it.each([
    [
      "o crédito",
      (user: UserEvent) => user.selectOptions(campoCredito(), "110000"),
    ],
    ["o prazo", (user: UserEvent) => user.selectOptions(campoPrazo(), "100")],
    ["a aba", (user: UserEvent) => user.click(aba("Moto"))],
    [
      "o modelo",
      (user: UserEvent) =>
        user.click(screen.getByRole("button", { name: /Remover modelo/ })),
    ],
  ])("mudar %s esconde o resultado e o formulário", async (_, mudar) => {
    const { user } = montar();
    pedir({ segmento: "automovel", modelo: "Pulse" });
    await simular(user, 100000, 80);
    expect(campoNome()).toBeTruthy();

    await mudar(user);

    expect(resultado().textContent).toBe("");
    expect(campoNome()).toBeNull();
  });

  it("nome e WhatsApp continuam preenchidos ao simular de novo", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);

    await simular(user, 110000, 100);

    expect(campoNome()!.value).toBe("Maria Souza");
    expect(campoTelefone()!.value).toBe("(93) 984009798");
  });
});

describe("Simulador: envio do contato", () => {
  it.each([
    ["vazio", "", ""],
    ["curto", " A ", "9398400979"],
  ])("recusa nome %s", async (_, nome, telefone) => {
    const { user } = montar();
    await simular(user, 100000, 80);
    if (nome) await user.type(campoNome()!, nome);
    if (telefone) await user.type(campoTelefone()!, telefone);

    await user.click(botaoEnviar());

    expect(enviarLead).not.toHaveBeenCalled();
    const campo = campoNome()!;
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    const aviso = document.getElementById(
      campo.getAttribute("aria-describedby")!,
    );
    expect(aviso?.getAttribute("role")).toBe("alert");
    expect(aviso?.textContent).toBe("Informe seu nome.");
    expect(document.activeElement).toBe(campo);
  });

  it.each([
    ["com número", "Maria 2"],
    ["com símbolo", "Ana (mãe)"],
    ["com cara de endereço de site", "Maria.Souza"],
    ["só de marcadores", "**"],
  ])(
    "nome %s: explica, foca o campo e não envia até a correção",
    async (_, nome) => {
      const { user } = montar();
      await simular(user, 100000, 80);
      await preencher(user, nome);

      await user.click(botaoEnviar());

      expect(enviarLead).not.toHaveBeenCalled();
      const campo = campoNome()!;
      const aviso = screen.getByRole("alert");
      expect(aviso.textContent).toBe(
        "Digite seu nome usando apenas letras e espaços.",
      );
      expect(campo.getAttribute("aria-invalid")).toBe("true");
      expect(campo.getAttribute("aria-describedby")).toBe(aviso.id);
      expect(document.activeElement).toBe(campo);
      expect(campoTelefone()!.getAttribute("aria-invalid")).toBeNull();

      await user.clear(campo);
      await user.type(campo, "Maria Souza");
      expect(screen.queryByRole("alert")).toBeNull();
      await user.click(botaoEnviar());
      expect(enviarLead).toHaveBeenCalledTimes(1);
    },
  );

  it("com nome e telefone errados, avisa os dois e foca o nome", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user, "Maria 2", "939840097");

    await user.click(botaoEnviar());

    expect(enviarLead).not.toHaveBeenCalled();
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toEqual([
      "Digite seu nome usando apenas letras e espaços.",
      "Informe um WhatsApp com DDD.",
    ]);
    expect(document.activeElement).toBe(campoNome());
  });

  it.each(["J. Silva", "Maria D\u2019Ávila", "Ana-Clara", "joao_silva"])(
    "envia o nome %s, que o servidor aceita",
    async (nome) => {
      const { user } = montar();
      await simular(user, 100000, 80);
      await preencher(user, nome);

      await user.click(botaoEnviar());

      expect(vi.mocked(enviarLead).mock.calls[0][0].nome).toBe(nome);
    },
  );

  it("recusa telefone com menos de 10 dígitos", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user, "Jo", "939840097");

    await user.click(botaoEnviar());

    expect(enviarLead).not.toHaveBeenCalled();
    const campo = campoTelefone()!;
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe(
      "Informe um WhatsApp com DDD.",
    );
    expect(document.activeElement).toBe(campo);
    expect(campoNome()!.getAttribute("aria-invalid")).toBeNull();

    await user.type(campo, "9");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(botaoEnviar());
    expect(enviarLead).toHaveBeenCalledTimes(1);
  });

  it("envia a simulação completa, com o modelo", async () => {
    const { user } = montar();
    pedir({ segmento: "automovel", modelo: "Pulse" });
    await simular(user, 100000, 80);
    await preencher(user, "  Maria Souza  ");

    await user.click(botaoEnviar());

    expect(enviarLead).toHaveBeenCalledTimes(1);
    expect(vi.mocked(enviarLead).mock.calls[0][0]).toStrictEqual({
      nome: "Maria Souza",
      telefone: "(93) 984009798",
      segmento: "automovel",
      modelo: "Pulse",
      credito: 100000,
      prazo: 80,
      origem: "simulador",
    });
  });

  it("não envia modelo nem prazo quando não existem", async () => {
    const { user } = montar();
    await user.click(aba("Imóvel"));
    await simular(user, 125000);
    await preencher(user);

    await user.click(botaoEnviar());

    expect(vi.mocked(enviarLead).mock.calls[0][0]).toStrictEqual({
      nome: "Maria Souza",
      telefone: "(93) 984009798",
      segmento: "imovel",
      credito: 125000,
      origem: "simulador",
    });
  });

  it("não envia duas vezes enquanto o primeiro envio não termina", async () => {
    const terminar = envioPendente();
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);
    const formulario = botaoEnviar().closest("form")!;

    await user.click(botaoEnviar());
    expect(botaoEnviar().disabled).toBe(true);
    expect(botaoEnviar().textContent).toBe("Enviando...");
    expect(campoNome()!.readOnly).toBe(true);
    expect(campoTelefone()!.readOnly).toBe(true);
    await user.click(botaoEnviar());
    fireEvent.submit(formulario);
    fireEvent.submit(formulario);

    expect(enviarLead).toHaveBeenCalledTimes(1);
    await terminar("entregue");
  });

  it("entregue: confirma e não oferece o botão de reserva", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);

    await user.click(botaoEnviar());

    const titulo = await screen.findByText("Recebemos seu contato, Maria!");
    expect(titulo.closest('[tabindex="-1"]')).toBe(document.activeElement);
    expect(campoNome()).toBeNull();
    expect(linkWhatsApp()).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    // O resumo da simulação continua à vista.
    expect(resultado().textContent).toContain(brl(1290.63));
  });

  it.each<[string, () => void]>([
    [
      "não entregue",
      () => vi.mocked(enviarLead).mockResolvedValue("nao_entregue"),
    ],
    ["com erro", () => vi.mocked(enviarLead).mockResolvedValue("erro")],
    [
      "que quebrou",
      () => vi.mocked(enviarLead).mockRejectedValue(new Error("rede")),
    ],
  ])(
    "envio %s: avisa e abre o WhatsApp com a mensagem pronta",
    async (_, preparar) => {
      preparar();
      const { user, container } = montar();
      pedir({ segmento: "automovel", modelo: "Pulse" });
      await simular(user, 100000, 80);
      await preencher(user);

      await user.click(botaoEnviar());

      const aviso = await screen.findByRole("alert");
      expect(aviso.textContent).toMatch(
        /Não foi possível enviar seus dados automaticamente/,
      );
      expect(container.textContent).not.toMatch(/recebemos/i);
      const link = linkWhatsApp()!;
      expect(link.getAttribute("href")).toBe(
        whatsappLink(
          [
            "Olá! Fiz uma simulação no site do Grupo WR e quero falar com um consultor.",
            "Nome: Maria Souza",
            "Tipo: Automóvel",
            "Modelo: Pulse",
            `Crédito: ${brl(100000)}`,
            "Prazo: 80 meses",
            `Parcela: ${brl(1290.63)}`,
          ].join("\n"),
        ),
      );
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(botaoEnviar().disabled).toBe(false);
    },
  );

  it("sem prazo e sem parcela, a mensagem diz isso", async () => {
    vi.mocked(enviarLead).mockResolvedValue("nao_entregue");
    const { user } = montar();
    await user.click(aba("Moto"));
    await simular(user, 16000);
    await preencher(user);

    await user.click(botaoEnviar());
    await screen.findByRole("alert");

    expect(linkWhatsApp()!.getAttribute("href")).toBe(
      whatsappLink(
        [
          "Olá! Fiz uma simulação no site do Grupo WR e quero falar com um consultor.",
          "Nome: Maria Souza",
          "Tipo: Moto",
          `Crédito: ${brl(16000)}`,
          "Prazo: a combinar com o consultor",
          "Parcela: sob consulta",
        ].join("\n"),
      ),
    );
  });

  it("deixa tentar de novo depois de uma falha", async () => {
    vi.mocked(enviarLead)
      .mockResolvedValueOnce("erro")
      .mockResolvedValueOnce("entregue");
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);

    await user.click(botaoEnviar());
    await screen.findByRole("alert");
    await user.click(botaoEnviar());

    expect(await screen.findByText("Recebemos seu contato, Maria!")).toBeTruthy();
    expect(enviarLead).toHaveBeenCalledTimes(2);
    expect(linkWhatsApp()).toBeNull();
  });

  it("clicar em Simular agora outra vez não reabre um contato já enviado", async () => {
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);
    await user.click(botaoEnviar());
    await screen.findByText("Recebemos seu contato, Maria!");

    await user.click(botaoSimular());

    expect(screen.getByText("Recebemos seu contato, Maria!")).toBeTruthy();
    expect(campoNome()).toBeNull();
  });

  it.each<[string, (user: UserEvent) => Promise<unknown>]>([
    ["o crédito", (user) => simular(user, 110000, 100)],
    [
      "a aba",
      async (user) => {
        await user.click(aba("Pesado"));
        await simular(user, 250000);
      },
    ],
    [
      "o modelo",
      async (user) => {
        pedir({ segmento: "automovel", modelo: "Pulse" });
        await user.click(botaoSimular());
      },
    ],
    [
      "o segmento pela página",
      async (user) => {
        pedir({ segmento: "moto" });
        await simular(user, 16000);
      },
    ],
  ])(
    "trocar %s durante o envio não libera um segundo envio",
    async (_, trocar) => {
      const terminar = envioPendente();
      const { user } = montar();
      await simular(user, 100000, 80);
      await preencher(user);
      await user.click(botaoEnviar());

      await trocar(user);

      expect(botaoEnviar().disabled).toBe(true);
      expect(botaoEnviar().textContent).toBe("Enviando...");
      expect(campoNome()!.readOnly).toBe(true);
      expect(campoTelefone()!.readOnly).toBe(true);
      await user.click(botaoEnviar());
      fireEvent.submit(botaoEnviar().closest("form")!);
      expect(enviarLead).toHaveBeenCalledTimes(1);

      await terminar("entregue");

      expect(botaoEnviar().disabled).toBe(false);
      expect(botaoEnviar().textContent).toBe("Quero ser atendido");
      expect(campoNome()!.readOnly).toBe(false);
      // Terminado o primeiro, a nova simulação pode ser enviada.
      await user.click(botaoEnviar());
      expect(enviarLead).toHaveBeenCalledTimes(2);
      await terminar("entregue");
      expect(screen.getByText("Recebemos seu contato, Maria!")).toBeTruthy();
    },
  );

  it("o envio que termina antes da nova simulação não deixa a trava presa", async () => {
    const terminar = envioPendente();
    const { user } = montar();
    await simular(user, 100000, 80);
    await preencher(user);
    await user.click(botaoEnviar());
    await user.click(aba("Pesado"));

    await terminar("erro");
    await simular(user, 250000);

    expect(botaoEnviar().disabled).toBe(false);
    expect(botaoEnviar().textContent).toBe("Quero ser atendido");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("resposta de uma simulação já trocada não vale para a nova", async () => {
    const terminar = envioPendente();
    const { user, container } = montar();
    await simular(user, 100000, 80);
    await preencher(user);
    await user.click(botaoEnviar());

    await simular(user, 110000, 100);
    await terminar("entregue");

    expect(container.textContent).not.toMatch(/recebemos/i);
    expect(botaoEnviar().disabled).toBe(false);
  });
});
