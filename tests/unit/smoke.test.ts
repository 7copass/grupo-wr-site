import { describe, expect, it } from "vitest";
import { brl } from "@/lib/tabela";

describe("ambiente de testes", () => {
  it("resolve o alias @/ e formata moeda em pt-BR", () => {
    expect(brl(909.86).replace(/\s/g, " ")).toBe("R$ 909,86");
  });
});
