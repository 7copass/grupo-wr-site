import { describe, expect, it } from "vitest";
import { validarNome } from "@/lib/nome";

describe("validarNome", () => {
  it.each([
    "Jo",
    "João D'Ávila",
    "Maria D’Ávila",
    "Ana-Clara dos Santos",
    "J. Silva",
    "J.Silva",
    "Maria S.Souza",
    "M.A.Silva",
    "Silva Jr.",
    "Zoë Gonçalves",
    "José da Silva",
    "Владимир",
    "a".repeat(80),
  ])("aceita %s e devolve o mesmo nome", (nome) => {
    expect(validarNome(nome)).toBe(nome);
  });

  it.each([
    ["  Maria Souza  ", "Maria Souza"],
    ["Maria \t\r\n  Souza", "Maria Souza"],
    ["Ma​ria‮", "Maria"],
    ["*Maria* _Souza_~`", "Maria Souza"],
    ["joao_silva", "joaosilva"],
    [`  ${"a".repeat(80)}**  `, "a".repeat(80)],
  ])("saneia %j antes de conferir", (digitado, limpo) => {
    expect(validarNome(digitado)).toBe(limpo);
  });

  it.each(["", " ", "a", " M ", "**", "a*", "a".repeat(81)])(
    "recusa pelo tamanho %j",
    (nome) => {
      expect(validarNome(nome)).toBeNull();
    },
  );

  it.each([
    "Maria 2",
    "Ana 💵",
    "Ana: promoção",
    "Maria, Silva",
    "Ana (mãe)",
    "Ana + Bia",
    "Ana ‘Bia’",
    "ana@golpe.test",
    "www．golpe．com",
    "[LEAD] falso",
  ])("recusa caractere que não é de nome: %j", (nome) => {
    expect(validarNome(nome)).toBeNull();
  });

  it.each([
    "golpe.com",
    "golpe.com.",
    "Acesse golpe.com agora",
    "www.x.co",
    "meu-golpe.com",
    "premio.рф",
    "gol​pe.com",
    "gol*pe.c_om",
    "Maria.Souza",
  ])("recusa o que parece endereço de site: %j", (nome) => {
    expect(validarNome(nome)).toBeNull();
  });
});
