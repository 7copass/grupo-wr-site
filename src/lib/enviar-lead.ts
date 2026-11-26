// Envio de contatos pelo navegador para POST /api/lead. Usado pelos formulários
// da página. Lida com dados pessoais: nada aqui vai para log ou para a URL.

import type { Modelo } from "@/lib/simulador-eventos";
import type { SegmentoId } from "@/lib/tabela";

// Maior que o limite que o servidor dá à API de WhatsApp (12s).
const TEMPO_LIMITE_MS = 15_000;

/** (00) 0000-0000 ou (00) 00000-0000, com no máximo 11 dígitos. */
export function mascaraTelefone(v: string): string {
  let d = v.replace(/\D/g, "");
  // Número colado ou preenchido com o código do país (+55). O que começa com
  // "(" já passou pela máscara: ali o 55 é o DDD e o excesso é só cortado.
  if (d.length > 11 && d.startsWith("55") && !v.startsWith("(")) {
    d = d.slice(2);
  }
  d = d.slice(0, 11);

  if (d.length <= 2) return d;
  const ddd = `(${d.slice(0, 2)})`;
  if (d.length <= 6) return `${ddd} ${d.slice(2)}`;
  const corte = d.length <= 10 ? 6 : 7;
  return `${ddd} ${d.slice(2, corte)}-${d.slice(corte)}`;
}

export type DadosLead = {
  nome: string;
  telefone: string;
  email?: string;
  segmento: SegmentoId;
  modelo?: Modelo;
  credito?: number;
  prazo?: number;
  origem: string;
};

export type ResultadoEnvio = "entregue" | "nao_entregue" | "erro";

/**
 * Nunca lança. Só devolve "entregue" quando a API confirma que a mensagem chegou
 * à equipe; qualquer dúvida vira "erro", para a tela oferecer outro caminho.
 */
export async function enviarLead(d: DadosLead): Promise<ResultadoEnvio> {
  // AbortController em vez de AbortSignal.timeout, que falta em navegadores
  // antigos e faria todo envio falhar neles.
  const controle = new AbortController();
  const cronometro = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(d),
      signal: controle.signal,
    });
    if (res.status !== 200) return "erro";

    const corpo = (await res.json()) as { entregue?: unknown } | null;
    if (corpo?.entregue === true) return "entregue";
    if (corpo?.entregue === false) return "nao_entregue";
    return "erro";
  } catch {
    return "erro";
  } finally {
    clearTimeout(cronometro);
  }
}
