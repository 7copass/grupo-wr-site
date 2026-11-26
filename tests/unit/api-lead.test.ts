// @vitest-environment node
import { inspect } from "node:util";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Mock } from "vitest";
import { POST } from "@/app/api/lead/route";
import { sendWhatsAppText } from "@/lib/whatsapp";

// Nenhum teste fala com a API real: `fetch` é sempre substituído e as variáveis
// apontam para um domínio reservado (.test).

const URL_FALSA = "https://whatsapp.test/v4/send";
const TOKEN_FALSO = "token-de-teste-123";

let fetchFalso: Mock<typeof fetch>;
let erroLog: Mock;
let infoLog: Mock;
let outrosLogs: Mock[];

const respostaDaApi = (corpo: unknown, status = 200) =>
  new Response(typeof corpo === "string" ? corpo : JSON.stringify(corpo), {
    status,
  });

beforeEach(() => {
  fetchFalso = vi.fn<typeof fetch>(async () => respostaDaApi({ success: true }));
  vi.stubGlobal("fetch", fetchFalso);
  vi.stubEnv("WHATSAPP_API_TOKEN", TOKEN_FALSO);
  vi.stubEnv("WHATSAPP_SEND_URL", URL_FALSA);
  vi.stubEnv("WHATSAPP_TO", "+55 (93) 90000-0000");
  erroLog = vi.spyOn(console, "error").mockImplementation(() => {});
  infoLog = vi.spyOn(console, "log").mockImplementation(() => {});
  outrosLogs = [
    vi.spyOn(console, "warn").mockImplementation(() => {}),
    vi.spyOn(console, "info").mockImplementation(() => {}),
    vi.spyOn(console, "debug").mockImplementation(() => {}),
  ];
});

afterEach(() => {
  vi.useRealTimers();
});

const valido = {
  nome: "Maria da Silva",
  telefone: "(93) 98400-1234",
  segmento: "automovel",
  origem: "simulador",
};

function requisicaoBruta(
  corpo: BodyInit | undefined,
  headers: Record<string, string> = {},
) {
  return new Request("http://localhost/api/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: corpo,
    // exigido pelo Node quando o corpo é um stream
    duplex: "half",
  } as RequestInit);
}

async function enviar(corpo: unknown) {
  const res = await POST(requisicaoBruta(JSON.stringify(corpo)));
  return { status: res.status, json: await res.json() };
}

function chamadaExterna() {
  expect(fetchFalso).toHaveBeenCalledTimes(1);
  const [url, init] = fetchFalso.mock.calls[0];
  return { url: String(url), init: init as RequestInit };
}

function corpoEnviado() {
  return JSON.parse(String(chamadaExterna().init.body)) as {
    chatId: string;
    text: string;
  };
}

const semEspacoFixo = (s: string) => s.replace(/ /g, " ");
const linhasDaMensagem = () => semEspacoFixo(corpoEnviado().text).split("\n");

async function mensagemDe(extra: Record<string, unknown>) {
  fetchFalso.mockClear();
  const r = await enviar({ ...valido, ...extra });
  expect(r.status).toBe(200);
  return linhasDaMensagem();
}

const linha = (linhas: string[], rotulo: string) =>
  linhas.find((l) => l.includes(rotulo));

const todosOsLogs = () =>
  inspect(
    [erroLog, infoLog, ...outrosLogs].map((m) => m.mock.calls),
    { depth: Infinity, breakLength: Infinity },
  );

describe("POST /api/lead: envio ao WhatsApp", () => {
  it("responde entregue:true e respeita o contrato da API externa", async () => {
    const r = await enviar(valido);

    expect(r).toEqual({ status: 200, json: { ok: true, entregue: true } });
    const { url, init } = chamadaExterna();
    expect(url).toBe(`${URL_FALSA}?token=${TOKEN_FALSO}`);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(init.redirect).toBe("error");
    expect(Object.keys(corpoEnviado()).sort()).toEqual(["chatId", "text"]);
    expect(corpoEnviado().chatId).toBe("5593900000000");
  });

  it("usa o número padrão da equipe quando WHATSAPP_TO não está definido", async () => {
    vi.stubEnv("WHATSAPP_TO", undefined);
    await enviar(valido);
    expect(corpoEnviado().chatId).toBe("5593984009798");
  });

  it("codifica o token na URL", async () => {
    vi.stubEnv("WHATSAPP_API_TOKEN", "a&b=c d");
    await enviar(valido);
    expect(chamadaExterna().url).toBe(`${URL_FALSA}?token=a%26b%3Dc%20d`);
  });
});

describe("POST /api/lead: mensagem", () => {
  it("monta a mensagem completa, na ordem combinada, com hora de Belém", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-26T15:30:00Z"));

    const linhas = await mensagemDe({
      email: "maria@exemplo.com",
      modelo: "Pulse",
      credito: 100000,
      prazo: 100,
    });

    expect(linhas).toEqual([
      "🔔 *Novo lead — Site Grupo WR*",
      "",
      "👤 *Nome:* Maria da Silva",
      "📱 *WhatsApp:* (93) 98400-1234",
      "🎯 *Interesse:* Automóvel",
      "🚗 *Modelo:* Pulse",
      "📧 *E-mail:* maria@exemplo.com",
      "💰 *Crédito:* R$ 100.000,00",
      "📅 *Prazo:* 100x",
      "💵 *Parcela:* R$ 909,86",
      "🌐 *Origem:* simulador",
      "🕒 26/11/2026, 12:30:00",
    ]);
  });

  it("omite as linhas sem dado", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-26T15:30:00Z"));

    const linhas = await mensagemDe({ origem: undefined });

    expect(linhas).toEqual([
      "🔔 *Novo lead — Site Grupo WR*",
      "",
      "👤 *Nome:* Maria da Silva",
      "📱 *WhatsApp:* (93) 98400-1234",
      "🎯 *Interesse:* Automóvel",
      "🕒 26/11/2026, 12:30:00",
    ]);
  });

  it("aceita o formulário antigo (credito e email vazios)", async () => {
    const linhas = await mensagemDe({
      segmento: "imovel",
      email: "",
      credito: "",
      origem: "cta-final",
    });

    expect(linhas).toHaveLength(7);
    expect(linha(linhas, "Crédito")).toBeUndefined();
    expect(linha(linhas, "E-mail")).toBeUndefined();
    expect(linha(linhas, "Parcela")).toBeUndefined();
  });

  it.each([
    ["automovel", "Automóvel"],
    ["imovel", "Imóvel"],
    ["moto", "Moto"],
    ["pesado", "Pesado"],
  ])("usa o rótulo do segmento %s", async (segmento, rotulo) => {
    const linhas = await mensagemDe({ segmento });
    expect(linha(linhas, "Interesse")).toBe(`🎯 *Interesse:* ${rotulo}`);
  });

  it.each(["Strada", "Pulse", "Mobi"])("inclui o modelo %s", async (modelo) => {
    const linhas = await mensagemDe({ modelo });
    expect(linha(linhas, "Modelo")).toBe(`🚗 *Modelo:* ${modelo}`);
  });

  it.for(["Toro", "pulse", "Pulse\nx", "", 3, null, ["Pulse"], {}])(
    "ignora o modelo inválido %j",
    async (modelo) => {
      const linhas = await mensagemDe({ modelo });
      expect(linha(linhas, "Modelo")).toBeUndefined();
    },
  );

  it.each(["imovel", "moto", "pesado"])(
    "ignora o modelo quando o segmento é %s",
    async (segmento) => {
      const linhas = await mensagemDe({ segmento, modelo: "Pulse" });
      expect(linha(linhas, "Modelo")).toBeUndefined();
    },
  );
});

describe("POST /api/lead: crédito, prazo e parcela", () => {
  it.each([
    ["automovel", 55000, 100, "R$ 550,42"],
    ["automovel", 100000, 80, "R$ 1.290,63"],
    ["pesado", 300000, 100, "R$ 3.692,28"],
  ])(
    "calcula no servidor a parcela de %s %d em %dx",
    async (segmento, credito, prazo, esperado) => {
      const linhas = await mensagemDe({ segmento, credito, prazo });
      expect(linha(linhas, "Prazo")).toBe(`📅 *Prazo:* ${prazo}x`);
      expect(linha(linhas, "Parcela")).toBe(`💵 *Parcela:* ${esperado}`);
    },
  );

  it("ignora qualquer parcela enviada pelo cliente", async () => {
    const linhas = await mensagemDe({
      credito: 100000,
      prazo: 100,
      parcela: 1.23,
      valorParcela: "R$ 1,23",
    });
    expect(linhas.filter((l) => l.includes("Parcela"))).toEqual([
      "💵 *Parcela:* R$ 909,86",
    ]);
    expect(linhas.join("\n")).not.toContain("1,23");
  });

  it("não mostra parcela vinda do cliente sem crédito", async () => {
    const linhas = await mensagemDe({ parcela: 1.23 });
    expect(linha(linhas, "Parcela")).toBeUndefined();
  });

  it.each([
    ["imovel", 100000, "R$ 100.000,00"],
    ["moto", 12000, "R$ 12.000,00"],
  ])(
    "diz 'Parcela sob consulta' para %s e ignora o prazo",
    async (segmento, credito, esperado) => {
      const linhas = await mensagemDe({ segmento, credito, prazo: 100 });
      expect(linha(linhas, "Crédito")).toBe(`💰 *Crédito:* ${esperado}`);
      expect(linha(linhas, "Prazo")).toBeUndefined();
      expect(linha(linhas, "Parcela")).toBe("💵 *Parcela sob consulta*");
    },
  );

  it("ignora prazo que não existe para o crédito (200 mil em 80x)", async () => {
    const linhas = await mensagemDe({ credito: 200000, prazo: 80 });
    expect(linha(linhas, "Crédito")).toBe("💰 *Crédito:* R$ 200.000,00");
    expect(linha(linhas, "Prazo")).toBeUndefined();
    expect(linha(linhas, "Parcela")).toBe("💵 *Parcela sob consulta*");
  });

  it.for(["100", "", 0, 60, -100, 100.5, null, [100], {}])(
    "ignora o prazo inválido %j",
    async (prazo) => {
      const linhas = await mensagemDe({ credito: 100000, prazo });
      expect(linha(linhas, "Crédito")).toBeDefined();
      expect(linha(linhas, "Prazo")).toBeUndefined();
      expect(linha(linhas, "Parcela")).toBe("💵 *Parcela sob consulta*");
    },
  );

  it.for([
    "100000",
    "",
    "R$ 100.000,00\nx",
    0,
    -100000,
    100000.5,
    123456,
    1e308,
    null,
    true,
    [100000],
    {},
  ])("ignora o crédito inválido %j (e o prazo junto)", async (credito) => {
    const linhas = await mensagemDe({ credito, prazo: 100 });
    expect(linha(linhas, "Crédito")).toBeUndefined();
    expect(linha(linhas, "Prazo")).toBeUndefined();
    expect(linha(linhas, "Parcela")).toBeUndefined();
  });

  it("ignora crédito que pertence a outro segmento", async () => {
    const linhas = await mensagemDe({
      segmento: "pesado",
      credito: 100000,
      prazo: 100,
    });
    expect(linha(linhas, "Crédito")).toBeUndefined();
  });
});

describe("POST /api/lead: corpo da requisição", () => {
  it.each(["", "{", "nome=Maria", "{'nome':'x'}"])(
    "responde 400 para JSON inválido %j",
    async (corpo) => {
      const res = await POST(requisicaoBruta(corpo));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, error: "invalid_json" });
      expect(fetchFalso).not.toHaveBeenCalled();
    },
  );

  it("responde 400 quando não há corpo", async () => {
    const res = await POST(requisicaoBruta(undefined));
    expect(res.status).toBe(400);
  });

  it("responde 400 quando a leitura do corpo falha", async () => {
    const quebrado = new ReadableStream<Uint8Array>({
      pull(c) {
        c.error(new Error("conexão caiu"));
      },
    });
    const res = await POST(requisicaoBruta(quebrado));
    expect(res.status).toBe(400);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  const comTamanho = (bytes: number) => {
    const base = JSON.stringify({ ...valido, extra: "" });
    return JSON.stringify({
      ...valido,
      extra: "a".repeat(bytes - Buffer.byteLength(base)),
    });
  };

  it("aceita corpo de até 4096 bytes", async () => {
    const res = await POST(requisicaoBruta(comTamanho(4096)));
    expect(res.status).toBe(200);
  });

  it("responde 413 acima de 4096 bytes", async () => {
    const res = await POST(requisicaoBruta(comTamanho(4097)));
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({
      ok: false,
      error: "payload_too_large",
    });
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("mede o tamanho em bytes, não em caracteres", async () => {
    const corpo = JSON.stringify({ ...valido, extra: "é".repeat(2100) });
    expect(corpo.length).toBeLessThan(4096);
    const res = await POST(requisicaoBruta(corpo));
    expect(res.status).toBe(413);
  });

  it("responde 413 pelo Content-Length declarado", async () => {
    const res = await POST(
      requisicaoBruta(JSON.stringify(valido), { "Content-Length": "50000" }),
    );
    expect(res.status).toBe(413);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("para de ler um corpo em stream assim que passa do limite", async () => {
    let pedacos = 0;
    let cancelado = false;
    const semFim = new ReadableStream<Uint8Array>({
      pull(c) {
        pedacos += 1;
        if (pedacos > 1000) return c.close();
        c.enqueue(new Uint8Array(1024).fill(32));
      },
      cancel() {
        cancelado = true;
      },
    });
    const res = await POST(requisicaoBruta(semFim));
    expect(res.status).toBe(413);
    expect(cancelado).toBe(true);
    expect(pedacos).toBeLessThan(20);
  });

  it("remonta acentos divididos entre pedaços do stream", async () => {
    const bytes = new TextEncoder().encode(
      JSON.stringify({ ...valido, nome: "João" }),
    );
    let i = 0;
    const porByte = new ReadableStream<Uint8Array>({
      pull(c) {
        if (i === bytes.length) return c.close();
        c.enqueue(bytes.slice(i, ++i));
      },
    });
    const res = await POST(requisicaoBruta(porByte));
    expect(res.status).toBe(200);
    expect(linha(linhasDaMensagem(), "Nome")).toBe("👤 *Nome:* João");
  });
});

describe("POST /api/lead: validação", () => {
  async function recusa(corpo: unknown, error: string) {
    const r = await enviar(corpo);
    expect(r).toEqual({ status: 422, json: { ok: false, error } });
    expect(fetchFalso).not.toHaveBeenCalled();
  }

  async function aceita(extra: Record<string, unknown>) {
    const r = await enviar({ ...valido, ...extra });
    expect(r.status).toBe(200);
  }

  it.for([null, [], [valido], 1, "texto", true])(
    "recusa com 422 o JSON que não é objeto: %j",
    async (corpo) => {
      await recusa(corpo, "invalid_body");
    },
  );

  it.for([undefined, null, 123, true, ["Maria"], { a: 1 }, "", " ", "a"])(
    "recusa o nome %j",
    async (nome) => {
      await recusa({ ...valido, nome }, "invalid_nome");
    },
  );

  it("recusa nome que só tem marcadores e quebras de linha", async () => {
    await recusa({ ...valido, nome: "**\n__~~``  a " }, "invalid_nome");
  });

  it("aceita nome de 2 a 80 caracteres e recusa 81", async () => {
    await aceita({ nome: "Jo" });
    await aceita({ nome: "a".repeat(80) });
    fetchFalso.mockClear();
    await recusa({ ...valido, nome: "a".repeat(81) }, "invalid_nome");
  });

  it.for([
    undefined,
    null,
    93984001234,
    ["93984001234"],
    { n: 1 },
    "",
    "abcdefghij",
    "939840012",
    "55939840012345",
    "93984001234" + "-".repeat(40),
  ])("recusa o telefone %j", async (telefone) => {
    await recusa({ ...valido, telefone }, "invalid_telefone");
  });

  it.each(["9398400123", "+55 (93) 98400-1234", "5593984001234"])(
    "aceita o telefone %s",
    async (telefone) => {
      await aceita({ telefone });
    },
  );

  it("descarta do telefone o que não é número nem pontuação de telefone", async () => {
    const linhas = await mensagemDe({
      telefone: "93 98400.1234\n*ligue* http://golpe.test",
    });
    expect(linha(linhas, "WhatsApp")).toBe("📱 *WhatsApp:* 93 98400.1234 .");
  });

  it.for([123, true, ["a@b.com"], { e: 1 }, "a".repeat(121)])(
    "recusa o e-mail %j",
    async (email) => {
      await recusa({ ...valido, email }, "invalid_email");
    },
  );

  it("aceita e-mail com 120 caracteres", async () => {
    const email = `${"a".repeat(108)}@exemplo.com`;
    expect(email).toHaveLength(120);
    const linhas = await mensagemDe({ email });
    expect(linha(linhas, "E-mail")).toBe(`📧 *E-mail:* ${email}`);
  });

  it.each([
    "joao_silva@exemplo.com",
    "_joao__silva_@exemplo.com.br",
    "joao.silva+wr_%1-x@sub-dominio.exemplo.com",
  ])("preserva o `_` do e-mail bem formado %s", async (email) => {
    const linhas = await mensagemDe({ email });
    expect(linha(linhas, "E-mail")).toBe(`📧 *E-mail:* ${email}`);
  });

  it("reconhece o e-mail depois de tirar espaços, quebras e invisíveis das bordas", async () => {
    const linhas = await mensagemDe({
      email: "\t joao_\u200bsilva@exemplo.com\u202e\r\n",
    });
    expect(linha(linhas, "E-mail")).toBe(
      "📧 *E-mail:* joao_silva@exemplo.com",
    );
  });

  it.each([
    ["joao_silva@exemplo", "joaosilva@exemplo"],
    ["joao_silva @exemplo.com", "joaosilva @exemplo.com"],
    ["joao_silva@ex_emplo.com", "joaosilva@exemplo.com"],
    ["joao_silva@exemplo.c", "joaosilva@exemplo.c"],
    ["joao_silva@@exemplo.com", "joaosilva@@exemplo.com"],
    ["*joao_silva@exemplo.com*", "joaosilva@exemplo.com"],
    ["joao~_`silva*@exemplo.com", "joaosilva@exemplo.com"],
    ["joao_silva@exemplo.com_", "joaosilva@exemplo.com"],
    ["joao_silva@exemplo.com\n_falso_", "joaosilva@exemplo.com falso"],
    ["joao_silva\n@exemplo.com", "joaosilva @exemplo.com"],
  ])(
    "saneia por completo o e-mail fora do formato %j",
    async (email, esperado) => {
      const linhas = await mensagemDe({ email });
      expect(linha(linhas, "E-mail")).toBe(`📧 *E-mail:* ${esperado}`);
      expect(linhas).toHaveLength(8);
    },
  );

  it("aplica o limite de 120 caracteres também ao e-mail com `_`", async () => {
    const email = `${"_".repeat(109)}@exemplo.com`;
    expect(email).toHaveLength(121);
    await recusa({ ...valido, email }, "invalid_email");
  });

  it("mantém a remoção do `_` fora do e-mail", async () => {
    const linhas = await mensagemDe({ nome: "joao_silva@exemplo.com" });
    expect(linha(linhas, "Nome")).toBe("👤 *Nome:* joaosilva@exemplo.com");
  });

  it.for([undefined, null, "", "   ", "**"])(
    "omite o e-mail %j",
    async (email) => {
      const linhas = await mensagemDe({ email });
      expect(linha(linhas, "E-mail")).toBeUndefined();
    },
  );

  it.for([
    undefined,
    null,
    "",
    "carro",
    "Automóvel",
    "toString",
    "__proto__",
    1,
    ["automovel"],
    {},
  ])("recusa o segmento %j", async (segmento) => {
    await recusa({ ...valido, segmento }, "invalid_segmento");
  });

  it.each(["hero", "cta-final", "Landing2", "a".repeat(40)])(
    "mantém a origem %s",
    async (origem) => {
      const linhas = await mensagemDe({ origem });
      expect(linha(linhas, "Origem")).toBe(`🌐 *Origem:* ${origem}`);
    },
  );

  it("aceita `_` na origem, trocando por `-` para não virar formatação", async () => {
    const linhas = await mensagemDe({ origem: "_cta_final_" });
    expect(linha(linhas, "Origem")).toBe("🌐 *Origem:* -cta-final-");
  });

  it.for([
    "",
    "com espaço",
    "hero\n",
    "<script>",
    "http://golpe.test",
    "origem*",
    "a".repeat(41),
    7,
    null,
    ["hero"],
    {},
  ])("ignora a origem inválida %j sem perder o contato", async (origem) => {
    const linhas = await mensagemDe({ origem });
    expect(linha(linhas, "Origem")).toBeUndefined();
  });
});

describe("POST /api/lead: texto do visitante saneado", () => {
  // quebras de linha (inclusive as Unicode), controles, invisíveis que mudam a
  // direção do texto e marcadores de formatação do WhatsApp
  const veneno =
    "\r\n  \u0085\u000b\f\t\u0000\u001b\u007f\u009b‮​*_~`";
  const proibidos =
    /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}*_~`]/u;

  it("impede forjar linhas pelo nome, telefone e e-mail", async () => {
    const linhas = await mensagemDe({
      nome: `Ana${veneno}\n💵 *Parcela:* R$ 1,00`,
      telefone: `93984001234${veneno}`,
      email: `ana@exemplo.com${veneno}\n🌐 *Origem:* falsa`,
      origem: undefined,
    });

    // cabeçalho, linha vazia, nome, WhatsApp, interesse, e-mail, data
    expect(linhas).toHaveLength(7);
    expect(linha(linhas, "Nome")).toBe("👤 *Nome:* Ana 💵 Parcela: R$ 1,00");
    expect(linha(linhas, "WhatsApp")).toBe("📱 *WhatsApp:* 93984001234");
    expect(linha(linhas, "E-mail")).toBe(
      "📧 *E-mail:* ana@exemplo.com 🌐 Origem: falsa",
    );
    for (const l of linhas.slice(2)) {
      const valor = l.replace(/^\S+ (\*[^*]+:\* )?/u, "");
      expect(valor).not.toMatch(proibidos);
    }
  });

  it("saneia nome e telefone também no log de falha", async () => {
    fetchFalso.mockResolvedValue(respostaDaApi({ success: false }));

    await enviar({
      ...valido,
      nome: `Ana${veneno}[LEAD] falso`,
      telefone: `93984001234\n[LEAD] falso`,
    });

    expect(erroLog).toHaveBeenCalledTimes(1);
    const dados = erroLog.mock.calls[0].at(-1);
    expect(dados).toEqual({
      nome: "Ana [LEAD] falso",
      telefone: "93984001234",
      segmento: "Automóvel",
      origem: "simulador",
    });
  });
});

describe("POST /api/lead: falha no envio", () => {
  const falhas: [string, () => void][] = [
    [
      "a API responde HTTP 500",
      () => fetchFalso.mockResolvedValue(respostaDaApi({ success: true }, 500)),
    ],
    [
      "a API responde success:false",
      () => fetchFalso.mockResolvedValue(respostaDaApi({ success: false })),
    ],
    [
      "success não é o booleano true",
      () => fetchFalso.mockResolvedValue(respostaDaApi({ success: "false" })),
    ],
    [
      "a resposta não é JSON",
      () => fetchFalso.mockResolvedValue(respostaDaApi("<html>")),
    ],
    [
      "a resposta é null",
      () => fetchFalso.mockResolvedValue(respostaDaApi("null")),
    ],
    [
      "o status da API ecoa o token e a URL",
      () =>
        fetchFalso.mockResolvedValue(
          respostaDaApi(
            {
              success: false,
              status: `falhou em ${URL_FALSA}?token=${TOKEN_FALSO}`,
            },
            401,
          ),
        ),
    ],
    [
      "o fetch lança erro com a URL e o token",
      () =>
        fetchFalso.mockRejectedValue(
          new TypeError(
            `Failed to parse URL from ${URL_FALSA}?token=${TOKEN_FALSO}`,
            { cause: new Error(`${URL_FALSA}?token=${TOKEN_FALSO}`) },
          ),
        ),
    ],
    [
      "o envio estoura o tempo",
      () =>
        fetchFalso.mockRejectedValue(
          new DOMException("The operation timed out.", "TimeoutError"),
        ),
    ],
  ];

  it.each(falhas)(
    "responde entregue:false e registra o contato quando %s",
    async (_caso, preparar) => {
      preparar();

      const r = await enviar(valido);

      expect(r).toEqual({ status: 200, json: { ok: true, entregue: false } });
      expect(erroLog).toHaveBeenCalledTimes(1);
      const logs = todosOsLogs();
      expect(logs).toContain("Maria da Silva");
      expect(logs).toContain("(93) 98400-1234");
      expect(logs).not.toContain(TOKEN_FALSO);
      expect(logs).not.toContain("whatsapp.test");
    },
  );

  it.each(["WHATSAPP_API_TOKEN", "WHATSAPP_SEND_URL"])(
    "responde entregue:false sem chamar a API quando falta %s",
    async (variavel) => {
      vi.stubEnv(variavel, "");

      const r = await enviar(valido);

      expect(r).toEqual({ status: 200, json: { ok: true, entregue: false } });
      expect(fetchFalso).not.toHaveBeenCalled();
      expect(todosOsLogs()).toContain("whatsapp_not_configured");
      expect(todosOsLogs()).toContain("Maria da Silva");
    },
  );

  it("não registra dados pessoais quando o envio dá certo", async () => {
    await enviar({ ...valido, email: "maria@exemplo.com" });

    const logs = todosOsLogs();
    for (const dado of ["Maria", "98400", "maria@exemplo.com", TOKEN_FALSO]) {
      expect(logs).not.toContain(dado);
    }
    expect(erroLog).not.toHaveBeenCalled();
  });
});

describe("sendWhatsAppText", () => {
  it.each([
    [
      "timeout",
      () =>
        fetchFalso.mockRejectedValue(
          new DOMException("timed out", "TimeoutError"),
        ),
      { ok: false, error: "timeout" },
    ],
    [
      "erro de rede",
      () =>
        fetchFalso.mockRejectedValue(
          new TypeError(`fetch failed ${URL_FALSA}?token=${TOKEN_FALSO}`),
        ),
      { ok: false, error: "network_error" },
    ],
    [
      "HTTP de erro",
      () =>
        fetchFalso.mockResolvedValue(
          respostaDaApi({ status: TOKEN_FALSO }, 502),
        ),
      { ok: false, status: 502, error: "http_502" },
    ],
    [
      "recusa da API",
      () =>
        fetchFalso.mockResolvedValue(
          respostaDaApi({ success: false, status: TOKEN_FALSO }),
        ),
      { ok: false, status: 200, error: "api_rejected" },
    ],
  ])("devolve só um código fixo em caso de %s", async (_c, preparar, esperado) => {
    preparar();
    await expect(sendWhatsAppText("5593900000000", "oi")).resolves.toEqual(
      esperado,
    );
  });

  it("não segue redirecionamento: falha como erro de rede", async () => {
    // imita o fetch: com redirect "error", um 307 rejeita em vez de reenviar
    fetchFalso.mockImplementation(async (_url, init) => {
      if (init?.redirect === "error") {
        throw new TypeError("fetch failed", {
          cause: new Error("unexpected redirect"),
        });
      }
      return respostaDaApi({ success: true });
    });

    await expect(sendWhatsAppText("5593900000000", "oi")).resolves.toEqual({
      ok: false,
      error: "network_error",
    });
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("limita o tempo de espera da API externa", async () => {
    const limite = vi.spyOn(AbortSignal, "timeout");
    await sendWhatsAppText("5593900000000", "oi");
    expect(limite).toHaveBeenCalledWith(12000);
    expect(chamadaExterna().init.signal).toBe(limite.mock.results[0].value);
  });
});
