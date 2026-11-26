// "Como funciona" (referência R3). As medidas em vw reproduzem a referência
// de 1536px; o min() trava o tamanho em telas maiores.

import Image from "next/image";
import { IMAGENS } from "@/lib/imagens";
import Faixas from "./Faixas";
import { IconChave, IconDocumento, IconPessoas } from "./icons";

// Cada ícone preenche uma parte diferente do próprio quadro: tamanho e traço
// são ajustados um a um para ficarem com o mesmo peso visual.
const PASSOS = [
  {
    titulo: "Escolha o crédito",
    Icone: IconDocumento,
    traco: 1.05,
    tamanho: "size-32 md:size-[min(11.4vw,10.9rem)]",
  },
  {
    titulo: "Participe do grupo",
    Icone: IconPessoas,
    traco: 0.9,
    tamanho: "size-36 md:size-[min(14.3vw,13.75rem)]",
  },
  {
    titulo: "Use sua carta após a contemplação",
    Icone: IconChave,
    traco: 1.1,
    tamanho: "size-28 md:size-[min(12vw,11.5rem)]",
  },
];

/** Foto da estrada com as três faixas vermelhas à esquerda. */
function Banner() {
  const { src, alt } = IMAGENS.bannerFuncionamento;

  return (
    <div className="relative h-36 overflow-hidden bg-grafite md:h-44 lg:aspect-[1536/199] lg:h-auto">
      {/* Em telas largas a foto fica à direita, como na referência. O trecho
          que sobra atrás das faixas é a própria foto espelhada (só paisagem). */}
      <div
        className="absolute inset-y-0 right-[calc(82.943%-1px)] hidden w-[82.943%] -scale-x-100 lg:block"
        aria-hidden="true"
      >
        <Image src={src} alt="" fill sizes="83vw" className="object-cover" />
      </div>
      <div className="absolute inset-y-0 right-0 w-full lg:w-[82.943%]">
        {/* No celular o corte mantém a grade do carro (~45% da largura). */}
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 83vw, (min-width: 768px) 1127px, 922px"
          className="object-cover object-[45%_center] lg:object-center"
        />
      </div>
      <svg
        viewBox="0 0 265 199"
        className="absolute bottom-0 left-0 aspect-[265/199] h-1/2 w-auto text-fiat md:h-full"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M9 199 89 0h37L45 199ZM72 199 153 0h37l-81 199ZM136 199 218 0h36l-81 199Z" />
      </svg>
    </div>
  );
}

export default function Steps() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-titulo"
      className="secao-clara relative overflow-hidden"
    >
      <Banner />

      <div className="mx-auto w-full max-w-[96rem] px-5 pb-16 pt-8 md:px-8 md:pb-[min(4.9vw,4.7rem)] md:pt-[min(2.4vw,2.3rem)] lg:px-[min(3.25vw,3.125rem)]">
        <div className="lg:pl-[min(0.8vw,0.75rem)]">
          <h2
            id="como-funciona-titulo"
            className="text-[2.25rem] font-extrabold leading-[1.1] md:text-[min(5.9vw,5.65rem)]"
          >
            Como funciona o consórcio
          </h2>
          <span
            className="risco mt-3 md:mt-[min(1.5vw,1.4rem)] lg:w-[min(11.2vw,10.75rem)]"
            aria-hidden="true"
          />
        </div>

        <ol className="mt-8 grid gap-4 md:mt-[min(3.4vw,3.25rem)] md:grid-cols-3 lg:gap-[min(2.1vw,2rem)]">
          {PASSOS.map(({ titulo, Icone, traco, tamanho }, indice) => (
            <li
              key={titulo}
              className="relative flex min-w-0 flex-col items-center rounded-[0.875rem] border bg-[#fdfbf9] px-3 pb-5 pt-8 shadow-[0_10px_28px_-18px_rgb(26_26_26/0.35)] md:rounded-[min(1.17vw,1.125rem)] md:pb-[min(1.2vw,1.15rem)] md:pt-[min(3.1vw,3rem)]"
            >
              {/* Aba numerada; a ordem já é anunciada pela lista. */}
              <span
                className="absolute -left-px -top-px flex aspect-[100/78] w-[4.75rem] items-center justify-center pr-[0.5rem] text-[2.25rem] font-extrabold leading-none text-white md:w-[min(6.5vw,6.25rem)] md:text-[min(3.5vw,3.35rem)]"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 100 78"
                  className="absolute inset-0 size-full text-fiat"
                  fill="currentColor"
                >
                  <path d="M0 18C0 8 8 0 18 0h82L81 62c-3 10-10 16-21 16H0Z" />
                </svg>
                <span className="relative">{indice + 1}</span>
              </span>

              <div className="flex h-32 w-full items-center justify-center text-fiat md:h-[min(9vw,8.65rem)]">
                <Icone className={`shrink-0 ${tamanho}`} strokeWidth={traco} />
              </div>
              <div className="mt-3 flex min-h-16 items-center md:mt-[min(0.8vw,0.75rem)] md:min-h-[min(6.4vw,6.15rem)]">
                <h3 className="text-balance text-center text-2xl font-extrabold leading-[1.25] md:text-[clamp(1.125rem,2.75vw,2.65rem)]">
                  {titulo}
                </h3>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-center gap-4 md:mt-[min(3.2vw,3rem)] md:gap-[min(1.8vw,1.75rem)] lg:pl-[min(0.5vw,0.5rem)]">
          <p className="text-base font-medium leading-snug md:text-[min(2.4vw,2.3rem)]">
            A contemplação acontece por sorteio ou lance, conforme as regras do
            grupo.
          </p>
          <Faixas className="h-7 shrink-0 md:h-[min(3vw,2.9rem)]" />
        </div>
      </div>

      {/* Cunha vermelha no canto inferior direito. */}
      <div
        className="absolute bottom-0 right-0 h-6 w-32 bg-fiat [clip-path:polygon(0_100%,100%_0,100%_100%)] md:h-[min(3.4vw,3.25rem)] md:w-[min(18vw,17.25rem)]"
        aria-hidden="true"
      />
    </section>
  );
}
