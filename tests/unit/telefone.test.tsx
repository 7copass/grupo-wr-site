// O campo de WhatsApp nos dois formulários, com a máscara e o envio reais: o que
// a pessoa vê no campo e o que o consultor recebe.

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LeadForm from "@/components/LeadForm";
import Simulator from "@/components/Simulator";

// Nenhum teste deste arquivo chega à rede: o fetch é sempre um dublê.
const fetchFalso = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchFalso.mockReset().mockResolvedValue(
    new Response(JSON.stringify({ ok: true, entregue: true }), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchFalso);
});

afterEach(cleanup);

const campo = () => screen.getByLabelText<HTMLInputElement>("WhatsApp");
const telefoneEnviado = () =>
  (JSON.parse(fetchFalso.mock.calls[0][1]?.body as string) as { telefone: string })
    .telefone;

const FORMULARIOS = [
  {
    formulario: "simulador",
    async abrir(user: UserEvent) {
      render(<Simulator />);
      await user.selectOptions(
        screen.getByRole("combobox", { name: "Valor da carta" }),
        "200000",
      );
      await user.click(screen.getByRole("button", { name: "Simular agora" }));
    },
    botao: "Quero ser atendido",
  },
  {
    formulario: "formulário final",
    async abrir() {
      render(<LeadForm />);
    },
    botao: "Quero simular agora",
  },
];

describe.each(FORMULARIOS)("WhatsApp no $formulario", ({ abrir, botao }) => {
  async function preparar() {
    const user = userEvent.setup();
    await abrir(user);
    await user.type(screen.getByLabelText("Nome"), "Maria Souza");
    return user;
  }

  const enviar = (user: UserEvent) =>
    user.click(screen.getByRole("button", { name: botao }));

  async function conferirEnvio(user: UserEvent, esperado: string) {
    expect(campo().value).toBe(esperado);
    await enviar(user);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(telefoneEnviado()).toBe(esperado);
  }

  it.each([
    ["93984009798", "(93) 98400-9798"],
    // com o código do país
    ["5593984009798", "(93) 98400-9798"],
    ["+5593984009798", "(93) 98400-9798"],
    ["+55 93 98400-9798", "(93) 98400-9798"],
    ["55 (93) 98400-9798", "(93) 98400-9798"],
    ["+55 93 3522-1111", "(93) 3522-1111"],
    // DDD 55 não é o código do país
    ["55999991234", "(55) 99999-1234"],
    ["(55) 99999-1234", "(55) 99999-1234"],
    ["5532221234", "(55) 3222-1234"],
    ["(55) 3222-1234", "(55) 3222-1234"],
    ["5555999991234", "(55) 99999-1234"],
    ["+55 55 99999-1234", "(55) 99999-1234"],
    ["+55 55 3222-1234", "(55) 3222-1234"],
  ])("digitando %j, mostra e envia %s", async (digitado, esperado) => {
    const user = await preparar();

    await user.type(campo(), digitado);

    await conferirEnvio(user, esperado);
  });

  const INTEIROS: [string, string][] = [
    ["+55 93 98400-9798", "(93) 98400-9798"],
    ["+5593984009798", "(93) 98400-9798"],
    ["5593984009798", "(93) 98400-9798"],
    ["+55 93 3522-1111", "(93) 3522-1111"],
    ["(55) 99999-1234", "(55) 99999-1234"],
    ["5532221234", "(55) 3222-1234"],
    ["+55 55 99999-1234", "(55) 99999-1234"],
  ];

  it.each(INTEIROS)("colando %j, mostra e envia %s", async (colado, esperado) => {
    const user = await preparar();

    await user.click(campo());
    await user.paste(colado);

    await conferirEnvio(user, esperado);
  });

  it.each(INTEIROS)(
    "com o preenchimento automático %j, mostra e envia %s",
    async (preenchido, esperado) => {
      const user = await preparar();

      fireEvent.change(campo(), { target: { value: preenchido } });

      await conferirEnvio(user, esperado);
    },
  );

  it.each([
    "559398400979",
    "+55 93 98400-979",
    "+55 93 98400-97",
    "+55 93 3522-111",
    "+55 93",
  ])(
    "número com código do país pela metade (%j) não é enviado nem vira outro",
    async (digitado) => {
      const user = await preparar();
      await user.type(campo(), digitado);

      await enviar(user);

      expect(fetchFalso).not.toHaveBeenCalled();
      expect(campo().getAttribute("aria-invalid")).toBe("true");
      // O 55 continua à vista, para dar para completar o número.
      expect(campo().value.replace(/\D/g, "")).toBe(digitado.replace(/\D/g, ""));
    },
  );

  it("completa depois um número que ficou pela metade", async () => {
    const user = await preparar();
    await user.type(campo(), "559398400979");
    await enviar(user);

    await user.type(campo(), "8");

    await conferirEnvio(user, "(93) 98400-9798");
  });

  it("um dígito a mais num DDD 55 pode ser apagado, sem perder o número", async () => {
    const user = await preparar();
    await user.type(campo(), "559999912345");
    await enviar(user);
    expect(fetchFalso).not.toHaveBeenCalled();

    await user.type(campo(), "{Backspace}");

    await conferirEnvio(user, "(55) 99999-1234");
  });

  it("ignora dígitos a mais depois do número completo", async () => {
    const user = await preparar();

    await user.type(campo(), "93984009798123");

    await conferirEnvio(user, "(93) 98400-9798");
  });

  it("apagar tudo e digitar de novo funciona", async () => {
    const user = await preparar();
    await user.type(campo(), "+55 93 98");

    await user.type(campo(), "{Backspace>20/}");
    expect(campo().value).toBe("");
    await user.type(campo(), "93984009798");

    await conferirEnvio(user, "(93) 98400-9798");
  });

  /** Digita com o cursor parado em `posicao`. */
  const digitarEm = (user: UserEvent, posicao: number, teclas: string) =>
    user.type(campo(), teclas, {
      initialSelectionStart: posicao,
      initialSelectionEnd: posicao,
    });

  it("corrige dígitos no meio sem o cursor pular para o fim", async () => {
    const user = await preparar();
    await user.type(campo(), "93984009798");

    // depois de "(93) 984": apaga "84" e digita "15"
    await digitarEm(user, 8, "{Backspace}{Backspace}15");

    expect(campo().selectionStart).toBe(8);
    await conferirEnvio(user, "(93) 91500-9798");
  });

  it("insere no meio um dígito que faltou", async () => {
    const user = await preparar();
    await user.type(campo(), "9398400978");

    // entre o "7" e o "8" finais de "(93) 9840-0978"
    await digitarEm(user, 13, "9");

    await conferirEnvio(user, "(93) 98400-9798");
  });

  it("apagar o traço não trava o cursor", async () => {
    const user = await preparar();
    await user.type(campo(), "93984009798");

    // logo depois do traço de "(93) 98400-9798"
    await digitarEm(user, 11, "{Backspace}{Backspace}1");

    await conferirEnvio(user, "(93) 98401-9798");
  });
});
