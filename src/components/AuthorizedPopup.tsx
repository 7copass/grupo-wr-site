"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { IconShield, IconX } from "./icons";

const AUTO_CLOSE_MS = 5000;

// Só o pop-up usa estas animações. Os 5s da barra acompanham AUTO_CLOSE_MS.
const ANIMACOES = `
@keyframes popup-entrada { from { opacity: 0; transform: translateY(18px); } }
@keyframes popup-contagem { to { transform: scaleX(0); } }
`;

// Mesma ordem/arquivos da seção "Marcas Parceiras".
const brands = [
  { src: "/brands/fiat.png", alt: "Fiat Consórcio", w: 480, h: 320 },
  {
    src: "/brands/volkswagen.png",
    alt: "Consórcio Volkswagen com a Embracon",
    w: 480,
    h: 232,
  },
  { src: "/brands/yamaha.png", alt: "Yamaha Consórcio", w: 480, h: 223 },
  { src: "/brands/embracon.png", alt: "Consórcio Embracon", w: 480, h: 233 },
  { src: "/brands/ancora.png", alt: "Âncora Consórcios", w: 480, h: 194 },
];

export default function AuthorizedPopup() {
  // Aparece sempre que a página carrega/recarrega (sem persistência em
  // localStorage/sessionStorage — é esse o comportamento pedido).
  const [open, setOpen] = useState(true);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authorized-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <style>{ANIMACOES}</style>
      {/* max-h-full: em telas baixas o conteúdo rola dentro da caixa. */}
      <div className="secao-escura relative max-h-full w-full max-w-md animate-[popup-entrada_0.6s_ease_both] overflow-y-auto rounded-2xl border p-6 shadow-2xl motion-reduce:animate-none sm:p-8">
        {/* barra de progresso do fechamento automático */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-white/10"
        >
          <div className="h-full origin-left animate-[popup-contagem_5s_linear_forwards] bg-fiat motion-reduce:animate-none" />
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Fechar"
          className="absolute right-3 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <IconX size={20} />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-fiat">
          <IconShield size={26} />
        </div>

        <h2
          id="authorized-popup-title"
          className="mt-4 text-2xl font-extrabold"
        >
          Somos revendedores <span className="text-fiat">autorizados</span>
        </h2>
        <span className="risco" aria-hidden="true" />
        <p className="mt-4 text-sm leading-relaxed text-white/75">
          O Grupo WR é revendedor autorizado das administradoras de consórcio
          Fiat, Volkswagen, Yamaha, Embracon e Âncora. Negocie com segurança.
        </p>

        {/* Fundo escuro obrigatório: os PNGs têm halo escuro ao redor. */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-lg border bg-grafite px-4 py-3">
          {brands.map((b) => (
            <Image
              key={b.src}
              src={b.src}
              alt={b.alt}
              width={b.w}
              height={b.h}
              className="h-7 w-auto object-contain"
            />
          ))}
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => setOpen(false)}
          className="btn btn-red mt-6 w-full px-6 py-3"
        >
          OK, entendi
        </button>
      </div>
    </div>
  );
}
