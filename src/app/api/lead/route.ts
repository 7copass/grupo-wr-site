import { NextResponse } from "next/server";
import type { Modelo } from "@/lib/simulador-eventos";
import { creditos, parcelaOficial, prazos, SEGMENTOS } from "@/lib/tabela";
import { buildLeadMessage, sendWhatsAppText } from "@/lib/whatsapp";

// Rota pública de captura de contatos. Tudo o que chega aqui é de origem não
// confiável: só o próprio site pode enviar, o corpo e o volume são limitados,
// cada campo é validado e saneado, e a parcela é sempre calculada no servidor
// (o valor enviado pelo cliente é ignorado).

const MAX_BYTES = 4096;
const MODELOS: Modelo[] = ["Strada", "Pulse", "Mobi"];
const ORIGEM_VALIDA = /^[A-Za-z0-9_-]{1,40}$/;
const EMAIL_ESTRITO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const NOME_VALIDO = /^[\p{L}\p{M} '’.-]+$/u;

const JANELA_MS = 60_000;
const MAX_ENVIOS_POR_JANELA = 5;
const MAX_IPS = 1000;

// Deixa o texto em uma linha só, sem caracteres de controle nem invisíveis.
function umaLinha(texto: string): string {
  return texto
    .replace(/[\p{Cf}\p{Cs}]/gu, "")
    .replace(/[\p{Cc}\s]+/gu, " ")
    .trim();
}

// Saneamento do texto do visitante: uma linha só e sem marcadores de formatação
// do WhatsApp, para ninguém forjar linhas na mensagem ou no log.
function limpar(texto: string): string {
  return umaLinha(texto.replace(/[*_~`]/g, ""));
}

// "golpe.com" no nome viraria link no WhatsApp. É tratado como endereço quando
// a mesma palavra tem dois trechos de 2 ou mais letras separados por ponto, o que
// deixa passar abreviações como "J. Silva" e "S.Souza".
function pareceEndereco(nome: string): boolean {
  return nome
    .split(" ")
    .some(
      (palavra) =>
        palavra.split(".").filter((t) => /\p{L}.*\p{L}/u.test(t)).length > 1,
    );
}

function hostDaOrigem(origin: string): string | null {
  try {
    return new URL(origin).host || null;
  } catch {
    return null; // inclui "Origin: null"
  }
}

// Barra envios disparados por outros sites no navegador do visitante. Compara o
// Origin com o host da própria requisição, sem lista de domínios, para as prévias
// funcionarem.
function vemDeOutroSite(headers: Headers): boolean {
  const relacao = headers.get("sec-fetch-site");
  if (relacao !== null && relacao !== "same-origin") return true;

  const origin = headers.get("origin");
  if (origin === null) return false;
  const host = hostDaOrigem(origin);
  return (
    host === null ||
    !["host", "x-forwarded-host"].some(
      (nome) => headers.get(nome)?.split(",")[0].trim().toLowerCase() === host,
    )
  );
}

function ipDe(headers: Headers): string | undefined {
  const ip =
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0].trim();
  return ip ? ip.slice(0, 64) : undefined;
}

// Limite de envios por IP, em memória. Em ambiente serverless ele vale apenas
// por instância e zera quando ela reinicia: serve só de contenção. A defesa forte
// é uma regra de rate limit para /api/lead no Firewall da Vercel.
// O Map fica na ordem do último envio aceito (o mais antigo primeiro).
const enviosPorIp = new Map<string, number[]>();

// Registra o envio e devolve true, ou devolve false se o IP atingiu o limite.
function liberarEnvio(ip: string): boolean {
  const agora = Date.now();
  const inicio = agora - JANELA_MS;

  for (const [chave, envios] of enviosPorIp) {
    if (envios[envios.length - 1] > inicio) break;
    enviosPorIp.delete(chave);
  }

  const recentes = (enviosPorIp.get(ip) ?? []).filter((t) => t > inicio);
  if (recentes.length >= MAX_ENVIOS_POR_JANELA) return false;

  enviosPorIp.delete(ip);
  if (enviosPorIp.size >= MAX_IPS) {
    enviosPorIp.delete(enviosPorIp.keys().next().value!);
  }
  enviosPorIp.set(ip, [...recentes, agora]);
  return true;
}

// Lê o corpo contando os bytes, sem confiar no Content-Length.
// Devolve null quando passa do limite.
async function lerCorpo(req: Request): Promise<string | null> {
  if (Number(req.headers.get("content-length")) > MAX_BYTES) return null;
  if (!req.body) return "";

  const leitor = req.body.getReader();
  const decodificador = new TextDecoder();
  let total = 0;
  let texto = "";
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return texto + decodificador.decode();
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await leitor.cancel().catch(() => {});
      return null;
    }
    texto += decodificador.decode(value, { stream: true });
  }
}

function validar(dados: Record<string, unknown>) {
  const nome = typeof dados.nome === "string" ? limpar(dados.nome) : "";
  if (
    nome.length < 2 ||
    nome.length > 80 ||
    !NOME_VALIDO.test(nome) ||
    pareceEndereco(nome)
  ) {
    return { erro: "invalid_nome" };
  }

  const telefone =
    typeof dados.telefone === "string"
      ? limpar(limpar(dados.telefone).replace(/[^0-9 ()+.-]/g, ""))
      : "";
  const digitos = telefone.replace(/\D/g, "").length;
  if (digitos < 10 || digitos > 13 || telefone.length > 30) {
    return { erro: "invalid_telefone" };
  }

  const emailBruto = dados.email ?? "";
  if (typeof emailBruto !== "string") return { erro: "invalid_email" };
  const email = umaLinha(emailBruto);
  if (email.length > 120) return { erro: "invalid_email" };

  const segmento = SEGMENTOS.find((s) => s.id === dados.segmento);
  if (!segmento) return { erro: "invalid_segmento" };

  // Os campos abaixo são opcionais: valor inválido é descartado, sem recusar o
  // contato.
  const modelo =
    segmento.id === "automovel"
      ? MODELOS.find((m) => m === dados.modelo)
      : undefined;

  const credito = creditos(segmento.id).find((c) => c === dados.credito);
  const prazo =
    credito === undefined
      ? undefined
      : prazos(segmento.id, credito).find((p) => p === dados.prazo);
  const parcela =
    credito === undefined || prazo === undefined
      ? null
      : parcelaOficial(segmento.id, credito, prazo);

  // `_` é aceito na origem, mas vira `-` para não virar formatação.
  const origem =
    typeof dados.origem === "string" && ORIGEM_VALIDA.test(dados.origem)
      ? dados.origem.replaceAll("_", "-")
      : undefined;

  return {
    lead: {
      nome,
      telefone,
      // fora do formato, o e-mail é descartado: nunca vai como texto livre
      email: EMAIL_ESTRITO.test(email) ? email : undefined,
      segmentoLabel: segmento.label,
      modelo,
      credito,
      prazo,
      parcela,
      origem,
    },
  };
}

const recusar = (status: number, error: string) =>
  NextResponse.json({ ok: false, error }, { status });

// Envia o contato ao WhatsApp da equipe. `entregue` diz à tela se o envio
// funcionou, para ela oferecer o WhatsApp direto quando não funcionar.
export async function POST(req: Request) {
  // Exigir JSON obriga o navegador a pedir permissão (preflight) antes de um
  // envio vindo de outro site, e essa permissão não é concedida.
  const tipo = req.headers.get("content-type")?.toLowerCase();
  if (!tipo?.startsWith("application/json")) {
    return recusar(415, "unsupported_media_type");
  }
  if (vemDeOutroSite(req.headers)) return recusar(403, "forbidden_origin");

  let dados: unknown;
  try {
    const texto = await lerCorpo(req);
    if (texto === null) return recusar(413, "payload_too_large");
    dados = JSON.parse(texto);
  } catch {
    return recusar(400, "invalid_json");
  }

  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    return recusar(422, "invalid_body");
  }

  const { lead, erro } = validar(dados as Record<string, unknown>);
  if (!lead) return recusar(422, erro);

  const ip = ipDe(req.headers);
  if (ip && !liberarEnvio(ip)) return recusar(429, "rate_limited");

  const to = process.env.WHATSAPP_TO || "5593984009798";
  const envio = await sendWhatsAppText(to, buildLeadMessage(lead));

  if (!envio.ok) {
    // Com a API fora do ar, este registro é o que permite recuperar o contato.
    console.error("[LEAD] falha ao enviar WhatsApp:", envio, {
      nome: lead.nome,
      telefone: lead.telefone,
      segmento: lead.segmentoLabel,
      origem: lead.origem,
    });
  } else {
    console.log("[LEAD] enviado ao WhatsApp:", {
      segmento: lead.segmentoLabel,
    });
  }

  return NextResponse.json({ ok: true, entregue: envio.ok });
}
