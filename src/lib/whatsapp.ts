// Cliente da API de WhatsApp (apibridge) — usado no servidor para notificar
// a equipe quando um lead é capturado. O token/URL vêm de variáveis de ambiente
// (.env.local localmente, Environment Variables na Vercel) e nunca vão para o
// cliente nem para o repositório.
//
// Atenção: a URL de envio leva o token. Por isso os erros devolvidos aqui são
// códigos fixos, nunca a mensagem do fetch nem o texto da API, que vão para o log.
//
// Contrato:
//   POST {WHATSAPP_SEND_URL}?token={WHATSAPP_API_TOKEN}
//   body: { "chatId": "<numero>", "text": "<mensagem>" }
//   resposta: { "success": true|false, "status": "..." }

import { brl } from "@/lib/tabela";

export type SendResult = { ok: boolean; status?: number; error?: string };

export async function sendWhatsAppText(
  to: string,
  text: string
): Promise<SendResult> {
  const token = process.env.WHATSAPP_API_TOKEN;
  const sendUrl = process.env.WHATSAPP_SEND_URL;

  if (!token || !sendUrl) {
    return { ok: false, error: "whatsapp_not_configured" };
  }

  const url = `${sendUrl}?token=${encodeURIComponent(token)}`;
  const chatId = to.replace(/\D/g, "");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, text }),
      // um redirecionamento reenviaria os dados do contato a outro endereço
      redirect: "error",
      // não deixa uma API lenta travar a resposta ao visitante
      signal: AbortSignal.timeout(12000),
    });

    const data = (await res.json().catch(() => null)) as {
      success?: unknown;
    } | null;

    if (res.ok && data?.success === true) {
      return { ok: true, status: res.status };
    }
    return {
      ok: false,
      status: res.status,
      error: res.ok ? "api_rejected" : `http_${res.status}`,
    };
  } catch (e) {
    const estourou = e instanceof Error && e.name === "TimeoutError";
    return { ok: false, error: estourou ? "timeout" : "network_error" };
  }
}

// Monta a mensagem de notificação do lead. Linhas sem dado são omitidas.
// Os textos precisam chegar já validados e saneados (ver /api/lead).
export function buildLeadMessage(data: {
  nome: string;
  telefone: string;
  segmentoLabel: string;
  modelo?: string;
  email?: string;
  credito?: number;
  prazo?: number;
  parcela?: number | null;
  origem?: string;
}) {
  const linhas = [
    "🔔 *Novo lead — Site Grupo WR*",
    "",
    `👤 *Nome:* ${data.nome}`,
    `📱 *WhatsApp:* ${data.telefone}`,
    `🎯 *Interesse:* ${data.segmentoLabel}`,
  ];
  if (data.modelo) linhas.push(`🚗 *Modelo:* ${data.modelo}`);
  if (data.email) linhas.push(`📧 *E-mail:* ${data.email}`);
  if (data.credito !== undefined) {
    linhas.push(`💰 *Crédito:* ${brl(data.credito)}`);
  }
  if (data.prazo !== undefined) linhas.push(`📅 *Prazo:* ${data.prazo}x`);
  if (data.credito !== undefined) {
    linhas.push(
      data.parcela == null
        ? "💵 *Parcela sob consulta*"
        : `💵 *Parcela:* ${brl(data.parcela)}`
    );
  }
  if (data.origem) linhas.push(`🌐 *Origem:* ${data.origem}`);
  linhas.push(
    `🕒 ${new Date().toLocaleString("pt-BR", { timeZone: "America/Belem" })}`
  );
  return linhas.join("\n");
}
