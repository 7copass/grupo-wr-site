import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  enviarLead,
  mascaraTelefone,
  telefoneCompleto,
  type DadosLead,
} from "@/lib/enviar-lead";

const dados: DadosLead = {
  nome: "Maria Souza",
  telefone: "(93) 98400-9798",
  email: "maria@exemplo.com",
  segmento: "automovel",
  modelo: "Pulse",
  credito: 90000,
  prazo: 80,
  origem: "simulador",
};

// Nenhum teste deste arquivo chega à rede: o fetch é sempre um dublê.
const fetchFalso = vi.fn<typeof fetch>();

const resposta = (corpo: unknown, status = 200) =>
  new Response(typeof corpo === "string" ? corpo : JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  fetchFalso.mockReset();
  vi.stubGlobal("fetch", fetchFalso);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("mascaraTelefone", () => {
  it.each([
    ["", ""],
    ["9", "9"],
    ["93", "93"],
    ["9398", "(93) 98"],
    ["933522", "(93) 3522"],
    ["9335221", "(93) 3522-1"],
    ["9335221111", "(93) 3522-1111"],
    ["93984009798", "(93) 98400-9798"],
  ])("formata %j como %j", (entrada, esperado) => {
    expect(mascaraTelefone(entrada)).toBe(esperado);
  });

  it("ignora o que não é dígito e não muda um número já formatado", () => {
    expect(mascaraTelefone("tel: 93 98400.9798")).toBe("(93) 98400-9798");
    expect(mascaraTelefone("(93) 98400-9798")).toBe("(93) 98400-9798");
    expect(mascaraTelefone("abc")).toBe("");
  });

  it("não passa de 11 dígitos", () => {
    expect(mascaraTelefone("939840097981234")).toBe("(93) 98400-9798");
  });

  it.each(["+55 93 98400-9798", "+5593984009798", "5593984009798"])(
    "descarta o código do país em número colado ou preenchido (%s)",
    (entrada) => {
      expect(mascaraTelefone(entrada)).toBe("(93) 98400-9798");
    },
  );

  it("não confunde o DDD 55 com o código do país", () => {
    expect(mascaraTelefone("55984009798")).toBe("(55) 98400-9798");
    // Um dígito a mais digitado no campo já formatado é só ignorado.
    expect(mascaraTelefone("(55) 98400-97981")).toBe("(55) 98400-9798");
    expect(mascaraTelefone("(55) 98400-979812")).toBe("(55) 98400-9798");
  });
});

describe("mascaraTelefone com o código do país pela metade", () => {
  it.each([
    ["+", "+"],
    ["+5", "+5"],
    ["+55", "+55"],
    ["+559", "+55 9"],
    ["+55 93 98", "+55 (93) 98"],
    ["+55 93 98400-979", "55 (93) 9840-0979"],
    ["559398400979", "55 (93) 9840-0979"],
  ])("não perde o 55 enquanto %j está incompleto", (entrada, esperado) => {
    expect(mascaraTelefone(entrada)).toBe(esperado);
    // aplicar de novo não muda nada
    expect(mascaraTelefone(esperado)).toBe(esperado);
  });

  it("o dígito que completa o número tira o código do país", () => {
    expect(mascaraTelefone("(55) 93984-00979")).toBe("55 (93) 9840-0979");
    expect(mascaraTelefone("55 (93) 9840-09798")).toBe("(93) 98400-9798");
  });

  it("apagar o dígito a mais volta ao número com DDD 55", () => {
    expect(mascaraTelefone("55 (99) 9991-234")).toBe("(55) 99999-1234");
  });

  it("tira o código do país escrito entre parênteses num número colado", () => {
    expect(mascaraTelefone("(+55) 93 98400-9798")).toBe("(93) 98400-9798");
  });

  it('um "+" que não é do código do país 55 é ignorado', () => {
    expect(mascaraTelefone("+93 98400-9798")).toBe("(93) 98400-9798");
  });
});

describe("telefoneCompleto", () => {
  it.each(["(93) 3522-1111", "(93) 98400-9798", "(55) 99999-1234"])(
    "aceita %s",
    (telefone) => {
      expect(telefoneCompleto(telefone)).toBe(true);
    },
  );

  it.each([
    "",
    "(93) 9840-09",
    "+55 (93) 9840-09",
    "+55 (93) 3522-111",
    "55 (93) 9840-0979",
  ])("recusa o número incompleto %j", (telefone) => {
    expect(telefoneCompleto(telefone)).toBe(false);
  });
});

describe("enviarLead", () => {
  it("faz um POST em /api/lead com os dados em JSON", async () => {
    fetchFalso.mockResolvedValue(resposta({ ok: true, entregue: true }));

    await enviarLead(dados);

    expect(fetchFalso).toHaveBeenCalledTimes(1);
    const [url, opcoes] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/lead");
    expect(opcoes?.method).toBe("POST");
    expect(new Headers(opcoes?.headers).get("content-type")).toBe(
      "application/json",
    );
    expect(JSON.parse(opcoes?.body as string)).toEqual(dados);
  });

  it("não envia os campos opcionais que não foram informados", async () => {
    fetchFalso.mockResolvedValue(resposta({ ok: true, entregue: true }));

    await enviarLead({
      nome: "João",
      telefone: "(93) 3522-1111",
      email: undefined,
      segmento: "imovel",
      origem: "cta-final",
    });

    expect(JSON.parse(fetchFalso.mock.calls[0][1]?.body as string)).toEqual({
      nome: "João",
      telefone: "(93) 3522-1111",
      segmento: "imovel",
      origem: "cta-final",
    });
  });

  it('devolve "entregue" quando a API confirma a entrega', async () => {
    fetchFalso.mockResolvedValue(resposta({ ok: true, entregue: true }));

    await expect(enviarLead(dados)).resolves.toBe("entregue");
  });

  it('devolve "nao_entregue" quando a API diz que não entregou', async () => {
    fetchFalso.mockResolvedValue(resposta({ ok: true, entregue: false }));

    await expect(enviarLead(dados)).resolves.toBe("nao_entregue");
  });

  it.each([201, 202, 400, 413, 422, 500, 503])(
    'devolve "erro" com status %i, mesmo que o corpo diga entregue',
    async (status) => {
      fetchFalso.mockResolvedValue(
        resposta({ ok: true, entregue: true }, status),
      );

      await expect(enviarLead(dados)).resolves.toBe("erro");
    },
  );

  it.each([
    ["que não é JSON", "<html>erro</html>"],
    ["vazio", ""],
    ["null", "null"],
    ["lista", "[true]"],
    ["sem o campo entregue", '{"ok":true}'],
    ["com entregue em texto", '{"ok":true,"entregue":"true"}'],
  ])('devolve "erro" com corpo %s', async (_caso, corpo) => {
    fetchFalso.mockResolvedValue(resposta(corpo));

    await expect(enviarLead(dados)).resolves.toBe("erro");
  });

  it('devolve "erro" quando a rede falha', async () => {
    fetchFalso.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(enviarLead(dados)).resolves.toBe("erro");
  });

  it('devolve "erro" quando o fetch lança na hora', async () => {
    fetchFalso.mockImplementation(() => {
      throw new Error("bloqueado");
    });

    await expect(enviarLead(dados)).resolves.toBe("erro");
  });

  it('desiste depois de 15s e devolve "erro"', async () => {
    vi.useFakeTimers();
    // Imita o fetch real: só termina quando o sinal é abortado.
    fetchFalso.mockImplementation(
      (_url, opcoes) =>
        new Promise((_resolve, reject) => {
          opcoes?.signal?.addEventListener("abort", () =>
            reject(new DOMException("abortado", "AbortError")),
          );
        }),
    );
    let resultado: string | undefined;
    void enviarLead(dados).then((r) => (resultado = r));

    await vi.advanceTimersByTimeAsync(14_999);
    expect(resultado).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(resultado).toBe("erro");
  });

  it("não deixa o cronômetro pendurado depois de responder", async () => {
    vi.useFakeTimers();
    fetchFalso.mockResolvedValue(resposta({ ok: true, entregue: true }));

    await enviarLead(dados);

    expect(vi.getTimerCount()).toBe(0);
  });
});
