// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { IMAGENS } from "@/lib/imagens";

const CHAVES = [
  "heroStrada",
  "simuladorStrada",
  "modeloStrada",
  "modeloPulse",
  "modeloMobi",
  "bannerFuncionamento",
  "chaveFiat",
];

/** Lê largura e altura do marcador SOF de um arquivo JPEG. */
function dimensoesJpeg(buf: Buffer): { width: number; height: number } {
  if (buf.length < 4 || buf.readUInt16BE(0) !== 0xffd8) {
    throw new Error("arquivo não é um JPEG");
  }
  let pos = 2;
  while (pos + 4 <= buf.length) {
    if (buf[pos] !== 0xff) throw new Error(`marcador inválido na posição ${pos}`);
    const marcador = buf[pos + 1];
    if (marcador === 0xff) {
      pos += 1; // byte de preenchimento
      continue;
    }
    // SOF0..SOF15, exceto DHT (C4), JPG (C8) e DAC (CC)
    const ehSof =
      marcador >= 0xc0 && marcador <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marcador);
    if (ehSof) {
      return { height: buf.readUInt16BE(pos + 5), width: buf.readUInt16BE(pos + 7) };
    }
    pos += 2 + buf.readUInt16BE(pos + 2);
  }
  throw new Error("JPEG sem marcador de dimensões");
}

describe("imagens das referências", () => {
  it("exporta exatamente as imagens combinadas no plano", () => {
    expect(Object.keys(IMAGENS).sort()).toEqual([...CHAVES].sort());
  });

  it("usa um arquivo diferente para cada imagem", () => {
    const caminhos = Object.values(IMAGENS).map((imagem) => imagem.src);
    expect(new Set(caminhos).size).toBe(caminhos.length);
  });

  describe.each(Object.entries(IMAGENS))("%s", (_chave, imagem) => {
    const arquivo = path.join(process.cwd(), "public", imagem.src);

    it("aponta para um JPEG existente em public/fiat", () => {
      expect(imagem.src).toMatch(/^\/fiat\/[a-z0-9-]+\.jpg$/);
      expect(existsSync(arquivo)).toBe(true);
    });

    it("declara as dimensões reais do arquivo", () => {
      expect({ width: imagem.width, height: imagem.height }).toEqual(
        dimensoesJpeg(readFileSync(arquivo)),
      );
    });

    it("tem texto alternativo descritivo", () => {
      expect(imagem.alt.trim().length).toBeGreaterThanOrEqual(15);
    });
  });
});
