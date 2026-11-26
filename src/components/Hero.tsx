"use client";

import Image from "next/image";
import { IMAGENS } from "@/lib/imagens";
import { pedirSimulacao } from "@/lib/simulador-eventos";

// A foto é só o lado direito da referência: o fundo em CSS continua a parede e
// o piso para a esquerda. `--foto` é a largura exibida (nunca passa de 842px,
// o tamanho do arquivo) e `--emenda` é onde o esfumado da foto termina.
const EMENDA = "calc(100% - var(--foto) * 0.94)";

// As bordas escuras à esquerda (--parede, --piso) só valem no desktop; abaixo
// disso a foto ocupa a largura toda e elas apareceriam como uma tarja.
const PAREDE = `linear-gradient(to right, var(--parede), #121315 ${EMENDA})`;

// Tons do piso do recorte, do horizonte até a base (um pouco mais escuros,
// porque o degradê liso parece mais claro que a textura da foto).
const PISO =
  "linear-gradient(to bottom, #121315, #212122 18%, #313131 42%, #393837 58%, #2a2a2a 74%, #333231)";
const PISO_ESCURECE = `linear-gradient(to right, rgb(0 0 0 / var(--piso)), #000 ${EMENDA})`;

export default function Hero() {
  return (
    <section
      id="topo"
      className="secao-escura relative isolate overflow-hidden [--foto:min(100vw,842px)] [--parede:#121315] [--piso:1] lg:min-h-[calc(var(--foto)*454/842)] lg:[--foto:min(54.8vw,842px)] lg:[--parede:#08080a] lg:[--piso:0.05]"
      style={{ backgroundImage: PAREDE }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(var(--foto)*0.15)]"
        style={{ backgroundImage: PISO, maskImage: PISO_ESCURECE }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1536px] px-5 pt-10 sm:px-8 lg:py-10 xl:px-16 xl:pt-16 2xl:pt-[4.5rem]">
        <h1 className="text-[2.125rem] font-extrabold leading-[1.07] text-balance sm:text-5xl lg:text-[clamp(2.5rem,4.4vw,4.25rem)] xl:leading-[0.98]">
          Planeje a compra do <br className="hidden sm:block" />
          seu próximo Fiat
        </h1>
        <p className="mt-3 text-[clamp(1.0625rem,1.53vw,1.46875rem)] leading-[1.4] text-balance text-white/90 lg:max-w-[28rem] xl:max-w-none">
          Compare opções de crédito e parcelas com o Grupo WR.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap 2xl:gap-[1.875rem]">
          <button
            type="button"
            className="btn btn-red h-14 px-7 text-lg xl:h-[3.75rem] xl:text-xl 2xl:h-16 2xl:px-10 2xl:text-[1.75rem]"
            onClick={() => pedirSimulacao({ segmento: "automovel" })}
          >
            Simular meu Fiat
          </button>
          <a
            href="#modelos"
            className="btn btn-contorno-claro h-14 px-7 text-lg xl:h-[3.75rem] xl:text-xl 2xl:h-16 2xl:px-[2.125rem] 2xl:text-[1.75rem]"
          >
            Ver modelos
          </a>
        </div>
      </div>

      {/* Duas máscaras aninhadas: a de fora esfuma a esquerda (faixas cortadas
          retas); a da foto esfuma o topo quando ela não encosta no cabeçalho. */}
      <div
        className="relative mt-2 ml-auto w-[var(--foto)] max-w-full lg:absolute lg:right-0 lg:bottom-0 lg:mt-0"
        style={{ maskImage: "linear-gradient(to right, transparent, #000 6%)" }}
      >
        <Image
          {...IMAGENS.heroStrada}
          alt={IMAGENS.heroStrada.alt}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1536px) 842px, (min-width: 1024px) 55vw, (min-width: 842px) 842px, 100vw"
          className="block h-auto w-full max-xl:[mask-image:linear-gradient(to_bottom,transparent,#000_14%)]"
        />
      </div>
    </section>
  );
}
