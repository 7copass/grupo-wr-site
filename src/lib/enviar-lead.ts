// Envio de contatos pelo navegador para POST /api/lead. Usado pelos formulários
// da página. Lida com dados pessoais: nada aqui vai para log ou para a URL.

import type { Modelo } from "@/lib/simulador-eventos";
import type { SegmentoId } from "@/lib/tabela";

// Maior que o limite que o servidor dá à API de WhatsApp (12s).
const TEMPO_LIMITE_MS = 15_000;

/** (00) 0000-0000 ou (00) 00000-0000, para até 11 dígitos. */
function formatarNacional(d: string): string {
  if (d.length <= 2) return d;
  const ddd = `(${d.slice(0, 2)})`;
  if (d.length <= 6) return `${ddd} ${d.slice(2)}`;
  const corte = d.length <= 10 ? 6 : 7;
  return `${ddd} ${d.slice(2, corte)}-${d.slice(corte)}`;
}

/**
 * Máscara do campo de telefone. Como roda a cada tecla, não pode jogar fora
 * dígitos de quem ainda está digitando o número com o código do país (+55):
 * completo, ele vira o número nacional; pela metade, o 55 continua à vista.
 *
 * Limite: um fixo digitado com 55 e sem "+" não se distingue de um número do
 * DDD 55 com dígitos a mais, e o excesso é cortado.
 */
export function mascaraTelefone(v: string): string {
  let d = v.replace(/\D/g, "");
  const comecaCom55 = "55".startsWith(d.slice(0, 2));
  const digitandoComMais = v.startsWith("+") && comecaCom55 && d.length < 12;
  // 55 + DDD + 9...: celular a um dígito de ficar completo. Fica sem o "+" para
  // que, apagado esse dígito, um número do DDD 55 volte ao formato normal.
  const celularPelaMetade = d.length === 12 && /^55[1-9]{2}9/.test(d);

  if (digitandoComMais || celularPelaMetade) {
    const pais = (digitandoComMais ? "+" : "") + d.slice(0, 2);
    return d.length > 2 ? `${pais} ${formatarNacional(d.slice(2))}` : pais;
  }

  // O que começa com "(" e um dígito já passou pela máscara: ali o 55 é o DDD e
  // o excesso é só cortado.
  if (d.length > 11 && d.startsWith("55") && !/^\(\d/.test(v)) {
    d = d.slice(2);
  }
  return formatarNacional(d.slice(0, 11));
}

/** Recebe o valor já mascarado: DDD e número, sem código do país pela metade. */
export function telefoneCompleto(v: string): boolean {
  const digitos = v.replace(/\D/g, "").length;
  return !v.startsWith("+") && digitos >= 10 && digitos <= 11;
}

/**
 * Escreve o valor mascarado no campo. Quem edita no meio continua com o cursor
 * depois da mesma quantidade de dígitos, em vez de ser jogado para o fim.
 */
export function escreverNoCampo(campo: HTMLInputElement, novo: string): void {
  const { value, selectionStart } = campo;
  if (value === novo) return;
  campo.value = novo; // leva o cursor para o fim
  if (selectionStart === null || selectionStart >= value.length) return;

  let faltam = value.slice(0, selectionStart).replace(/\D/g, "").length;
  let posicao = 0;
  while (faltam > 0 && posicao < novo.length) {
    if (/\d/.test(novo[posicao])) faltam -= 1;
    posicao += 1;
  }
  campo.setSelectionRange(posicao, posicao);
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
