// Regra do nome do visitante, a mesma no servidor (/api/lead) e nos formulários,
// para a tela avisar antes do envio o que a API recusaria.

const NOME_VALIDO = /^[\p{L}\p{M} '’.-]+$/u;

export const AVISO_NOME_INVALIDO =
  "Digite seu nome usando apenas letras e espaços.";

// Deixa o texto em uma linha só, sem caracteres de controle nem invisíveis.
export function umaLinha(texto: string): string {
  return texto
    .replace(/[\p{Cf}\p{Cs}]/gu, "")
    .replace(/[\p{Cc}\s]+/gu, " ")
    .trim();
}

// Saneamento do texto do visitante: uma linha só e sem marcadores de formatação
// do WhatsApp, para ninguém forjar linhas na mensagem ou no log.
export function limpar(texto: string): string {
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

/** Devolve o nome já saneado, ou null quando ele não é aceito. */
export function validarNome(texto: string): string | null {
  const nome = limpar(texto);
  const aceito =
    nome.length >= 2 &&
    nome.length <= 80 &&
    NOME_VALIDO.test(nome) &&
    !pareceEndereco(nome);
  return aceito ? nome : null;
}
