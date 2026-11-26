// "Clientes do Grupo WR" (referência R4). As medidas em vw reproduzem a
// referência de 1536px; o min() trava o tamanho em telas maiores.

import Image from "next/image";
import { IMAGENS } from "@/lib/imagens";
import Faixas from "./Faixas";

type Cliente = {
  /** Arquivo em public/, somente com autorização do cliente. */
  foto?: { src: string; alt: string };
  nome?: string;
  cidade?: string;
  modelo?: string;
};

// Um item por espaço. Preencha apenas com dados reais e autorizados; o que
// ficar vazio aparece como espaço reservado. Nunca use exemplos inventados.
const CLIENTES: Cliente[] = [{}, {}, {}];

/** Carro escurecido que ocupa o espaço enquanto não há foto. */
function SilhuetaCarro() {
  return (
    <svg
      viewBox="0 0 382 302"
      className="absolute inset-0 size-full"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="200" cy="253" rx="190" ry="13" fill="#24211f" />
      <path
        d="M22 168c2-26 18-38 44-46l52-14c24-28 46-48 78-56 39-8 104-8 142 2 18 8 30 28 36 50l8 8v102l-30 10c-2-34-20-54-46-52s-42 26-44 60l-48 10c-54 8-134 2-170-10-16-8-24-36-22-64Z"
        fill="#2b2826"
        stroke="#4a4541"
        strokeWidth="1.5"
      />
      <path
        d="M128 108c20-24 40-42 70-48 26-5 54-5 70-2l-24 46c-34-4-80-2-116 4ZM280 60c26-2 46 0 56 6 10 10 18 22 22 34l-96 4Z"
        fill="#1f1d1c"
        stroke="#47423e"
      />
      <path d="m250 109 24-9 9 14-25 6Z" fill="#242220" stroke="#4a4541" />
      <path
        d="M34 142c16-4 32 0 46 9l-5 8c-15-2-29-6-41-10ZM150 148c22-10 50-15 74-12l-10 15c-22 1-42 4-62 8Z"
        fill="#5a544f"
      />
      <path
        d="M68 164c28-7 58-7 86 0l-12 32c-20 4-42 4-60 0ZM52 212c48 13 106 13 150 2l-12 18c-40 9-90 9-126-1Z"
        fill="#1b1a19"
        stroke="#403c39"
      />
      <path
        d="M24 172c30 12 40 14 46 14M160 182c30-6 56-14 90-34M232 130c40-8 90-10 146-6"
        fill="none"
        stroke="#403c39"
        strokeWidth="1.5"
      />
      <circle cx="308" cy="224" r="40" fill="#181716" />
      <circle cx="308" cy="224" r="23" fill="#242220" stroke="#47423e" />
      <path
        d="M308 202v44M286 224h44M292 208l32 32M324 208l-32 32"
        stroke="#3a3633"
        strokeWidth="3"
      />
    </svg>
  );
}

function EspacoCliente({ foto, nome, cidade, modelo }: Cliente) {
  const legenda = [nome, cidade, modelo].filter(Boolean).join(" • ");

  return (
    // @container: os textos escalam com a largura do próprio cartão (cqw).
    <figure className="@container min-w-0">
      <div className="relative aspect-[19/15] overflow-hidden rounded-[min(1.17vw,1.125rem)] bg-[linear-gradient(180deg,#403c39,#2f2c2a)] max-md:rounded-2xl">
        {foto ? (
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            sizes="(min-width: 768px) 25vw, 384px"
            className="object-cover"
          />
        ) : (
          <>
            <SilhuetaCarro />
            <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-[clamp(1.125rem,10.4cqw,2.5rem)] font-bold text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.6)]">
              Foto do cliente
            </span>
          </>
        )}
      </div>
      <figcaption className="mt-3 rounded-[0.875rem] bg-[#e7e0da] px-2 py-[0.6em] text-center text-[clamp(0.8125rem,6.6cqw,1.625rem)] font-bold leading-[1.4] md:mt-[min(1vw,0.95rem)]">
        {legenda || "Nome • Cidade • Modelo"}
      </figcaption>
    </figure>
  );
}

export default function Clientes() {
  return (
    <section
      id="clientes"
      aria-labelledby="clientes-titulo"
      className="secao-clara relative overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[96rem] px-5 pb-16 pt-12 md:px-8 md:pb-[min(4.2vw,4rem)] md:pt-[min(7vw,6.75rem)] lg:pl-[min(2.8vw,2.7rem)] lg:pr-[min(19.2vw,18.4rem)]">
        <div className="flex items-center gap-2 md:gap-[min(0.8vw,0.75rem)] lg:pl-[min(0.4vw,0.375rem)]">
          <Faixas className="h-8 shrink-0 md:h-[min(5.1vw,4.9rem)]" />
          <h2
            id="clientes-titulo"
            className="text-balance text-[2rem] font-extrabold leading-[1.1] md:text-[min(5.95vw,5.7rem)]"
          >
            Clientes do Grupo WR
          </h2>
        </div>
        <p className="mt-3 text-lg font-medium leading-[1.3] md:mt-[min(0.6vw,0.6rem)] md:pl-[min(6.6vw,6.3rem)] md:text-[min(2.55vw,2.45rem)]">
          Histórias de quem conquistou seu Fiat.
        </p>

        <div className="mx-auto mt-8 grid max-w-sm gap-6 md:mt-[min(4.7vw,4.5rem)] md:max-w-none md:grid-cols-3 md:gap-[min(1.85vw,1.75rem)]">
          {CLIENTES.map((cliente, indice) => (
            // Lista fixa, sem reordenação: o índice identifica o espaço.
            <EspacoCliente key={indice} {...cliente} />
          ))}
        </div>

        <div className="mt-8 flex items-center gap-4 md:mt-[min(4.2vw,4rem)] md:gap-[min(1.35vw,1.3rem)]">
          <span
            className="h-1.5 w-10 shrink-0 bg-fiat md:w-[min(3.65vw,3.5rem)]"
            aria-hidden="true"
          />
          <p className="text-base font-medium md:text-[min(1.65vw,1.575rem)]">
            Espaço para fotos e depoimentos autorizados.
          </p>
        </div>
      </div>

      {/* Chave à direita só em telas largas, fundida no creme pela esquerda. */}
      <div className="absolute bottom-[min(3.4vw,3.25rem)] right-0 top-0 hidden w-[min(18.75%,18rem)] [mask-image:linear-gradient(to_right,transparent,#000_14%)] lg:block">
        <Image
          src={IMAGENS.chaveFiat.src}
          alt={IMAGENS.chaveFiat.alt}
          fill
          sizes="(min-width: 1536px) 288px, 19vw"
          className="object-cover object-[left_30%]"
        />
      </div>

      {/* Faixa vermelha no canto inferior direito, por cima da foto. */}
      <div
        className="absolute bottom-0 right-0 h-6 w-1/3 bg-fiat [clip-path:polygon(10%_0,100%_0,100%_100%,0_100%)] md:h-[max(1.5rem,min(3.4vw,3.25rem))]"
        aria-hidden="true"
      />
    </section>
  );
}
