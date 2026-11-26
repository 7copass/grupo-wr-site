// Marca "Grupo WR | FIAT Consórcios" em texto e SVG, só para fundo escuro.
// Todas as medidas são em `em`: para mudar o tamanho, passe uma classe de
// tamanho de fonte responsiva em `className` (ex.: "sm:text-[1.75rem]").

import { site } from "@/lib/site";

type LogoProps = {
  className?: string;
  /** Mostra o slogan do Grupo WR abaixo da marca. */
  tagline?: boolean;
};

export default function Logo({ className = "", tagline = true }: LogoProps) {
  return (
    <div
      // O tamanho base encolhe em telas de 320px para a marca não estourar.
      className={`flex flex-col items-start gap-1.5 text-[length:clamp(1.125rem,6.4vw,1.5rem)] leading-none text-white ${className}`.trim()}
    >
      <div className="flex items-center gap-[0.8em] whitespace-nowrap">
        <span className="font-extrabold tracking-tight">
          Grupo <span className="text-fiat">WR</span>
        </span>{" "}
        <span aria-hidden="true" className="h-[0.9em] w-px bg-white/60" />
        <span className="flex items-center gap-[0.22em]">
          {/* Letreiro condensado desenhado aqui: não depende de arquivo. */}
          <svg
            role="img"
            aria-label="FIAT"
            viewBox="0 0 51.5 32"
            fill="currentColor"
            className="h-[0.75em] w-auto shrink-0"
            style={{ aspectRatio: "51.5 / 32" }}
          >
            <path d="M0 0h11v6H5.5v7H10v6H5.5v13H0Z" />
            <path d="M14 0h5.5v32H14Z" />
            <path
              fillRule="evenodd"
              d="M22 32 26.2 0h7.6L38 32h-5.5l-.7-6h-3.6l-.7 6ZM29 20.5h2L30 10Z"
            />
            <path d="M39.5 0h12v6h-3.25v26h-5.5V6H39.5Z" />
          </svg>{" "}
          <span className="text-[0.58em] font-medium">Consórcios</span>
        </span>
      </div>
      {tagline && (
        <span className="text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-white/70">
          {site.tagline}
        </span>
      )}
    </div>
  );
}
