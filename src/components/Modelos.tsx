"use client";

import Image from "next/image";
import { IMAGENS, type Imagem } from "@/lib/imagens";
import { pedirSimulacao, type Modelo } from "@/lib/simulador-eventos";

const MODELOS: { nome: Modelo; foto: Imagem }[] = [
  { nome: "Strada", foto: IMAGENS.modeloStrada },
  { nome: "Pulse", foto: IMAGENS.modeloPulse },
  { nome: "Mobi", foto: IMAGENS.modeloMobi },
];

export default function Modelos() {
  return (
    <section
      id="modelos"
      aria-labelledby="modelos-titulo"
      className="secao-clara pt-12 pb-12 md:pt-16 md:pb-14 2xl:pt-[4.25rem]"
    >
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <h2
          id="modelos-titulo"
          className="text-center text-[2rem] font-extrabold leading-[1.15] text-balance md:text-[clamp(2rem,5.2vw,5rem)]"
        >
          Escolha o Fiat que você quer simular
        </h2>
        <span className="risco mx-auto" aria-hidden="true" />

        <ul className="mt-10 grid gap-6 md:grid-cols-3 md:gap-[1.125rem] 2xl:mt-[4.5rem]">
          {MODELOS.map(({ nome, foto }) => (
            <li
              key={nome}
              className="mx-auto flex w-full max-w-[30.625rem] min-w-0 flex-col rounded-[14px] bg-white/25 shadow-[0_1px_10px_rgb(26_26_26/0.06)] md:max-w-none"
            >
              <Image
                {...foto}
                alt={foto.alt}
                sizes="(min-width: 1536px) 490px, (min-width: 768px) 33vw, (min-width: 522px) 490px, 100vw"
                className="h-auto w-full rounded-[14px]"
              />
              <h3 className="mt-5 px-3 text-center text-[1.75rem] font-extrabold leading-tight md:text-[clamp(1.5rem,3.4vw,3.25rem)] 2xl:mt-4">
                Fiat {nome}
              </h3>
              {/* O recuo fica no wrapper: .btn não aceita utilitários de display. */}
              <div className="mt-5 flex flex-col px-[11.6%] pb-6 md:px-[8%] xl:px-[11.6%] xl:pb-8 2xl:mt-8 2xl:pb-10">
                <button
                  type="button"
                  className="btn btn-contorno-red h-14 px-2 text-lg md:h-[clamp(2.75rem,4.95vw,4.75rem)] md:text-[clamp(0.9375rem,2.5vw,2.375rem)]"
                  onClick={() =>
                    pedirSimulacao({ segmento: "automovel", modelo: nome })
                  }
                >
                  Simular {nome}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
