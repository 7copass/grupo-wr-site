import { NextResponse } from "next/server";
import type { Modelo } from "@/lib/simulador-eventos";
import { creditos, parcelaOficial, prazos, SEGMENTOS } from "@/lib/tabela";
import { buildLeadMessage, sendWhatsAppText } from "@/lib/whatsapp";

// Rota pública de captura de contatos. Tudo o que chega aqui é de origem não
// confiável: o corpo é limitado, cada campo é validado e saneado, e a parcela é
// sempre calculada no servidor (o valor enviado pelo cliente é ignorado).

const MAX_BYTES = 4096;
const MODELOS: Modelo[] = ["Strada", "Pulse", "Mobi"];
const ORIGEM_VALIDA = /^[A-Za-z0-9_-]{1,40}$/;
const EMAIL_ESTRITO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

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

// E-mail bem formado mantém o `_`, que faz parte do endereço. Qualquer outro
// valor passa pelo saneamento completo.
function limparEmail(texto: string): string {
  const linha = umaLinha(texto);
  return EMAIL_ESTRITO.test(linha) ? linha : limpar(texto);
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
  if (nome.length < 2 || nome.length > 80) return { erro: "invalid_nome" };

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
  const email = limparEmail(emailBruto);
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
      email: email || undefined,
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
