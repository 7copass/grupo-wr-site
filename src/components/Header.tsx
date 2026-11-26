"use client";

import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import Logo from "./Logo";
import { whatsappLink } from "@/lib/site";
import { pedirSimulacao } from "@/lib/simulador-eventos";
import { SEGMENTOS, type SegmentoId } from "@/lib/tabela";
import { IconChevronBaixo, IconMenu, IconWhatsApp, IconX } from "./icons";

const LINK_INICIO = { label: "Início", href: "#topo" };

// Links que vêm depois do menu "Consórcios".
const LINKS = [
  { label: "Modelos", href: "#modelos" },
  { label: "Vantagens", href: "#vantagens" },
  { label: "Sobre o Grupo WR", href: "#sobre" },
];

const LINK_WHATSAPP = whatsappLink(
  "Olá! Quero saber mais sobre o consórcio do Grupo WR.",
);

/** Só um menu fica aberto por vez. */
type MenuAberto = "consorcios" | "celular" | null;

const classeLink =
  "block whitespace-nowrap py-2 text-white/90 transition-colors hover:text-white";
// Mesmas margens do Hero, para a marca alinhar com o título.
const classeFaixa = "mx-auto w-full max-w-[1536px] px-5 sm:px-8 xl:px-16";
const classeItemCelular =
  "block w-full rounded-lg px-3 py-3 text-left font-semibold hover:bg-white/10";

export default function Header() {
  const [aberto, setAberto] = useState<MenuAberto>(null);
  const cabecalho = useRef<HTMLElement>(null);
  const areaConsorcios = useRef<HTMLLIElement>(null);
  const botaoConsorcios = useRef<HTMLButtonElement>(null);
  const botaoCelular = useRef<HTMLButtonElement>(null);
  const idConsorcios = useId();
  const idCelular = useId();
  const idGrupo = useId();

  // Com um menu aberto: Esc e toque ou clique fora dele fecham.
  useEffect(() => {
    if (!aberto) return;
    const suspenso = aberto === "consorcios";
    const area = suspenso ? areaConsorcios.current : cabecalho.current;
    const gatilho = suspenso ? botaoConsorcios.current : botaoCelular.current;

    function aoTeclar(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setAberto(null);
      gatilho?.focus({ preventScroll: true });
    }
    function aoApontar(e: Event) {
      if (!area?.contains(e.target as Node)) setAberto(null);
    }

    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoApontar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoApontar);
    };
  }, [aberto]);

  const fechar = () => setAberto(null);

  // Fecha quando o foco do teclado vai para fora. Sem destino não fecha: o
  // Safari não foca botões no clique, e o item sumiria antes de ser escolhido.
  function fecharAoSair(e: FocusEvent<HTMLElement>) {
    const destino = e.relatedTarget;
    if (destino && !e.currentTarget.contains(destino)) fechar();
  }

  function simular(segmento: SegmentoId, gatilho: HTMLButtonElement | null) {
    fechar();
    // O item escolhido some junto com o menu: o foco volta para quem o abriu.
    gatilho?.focus({ preventScroll: true });
    pedirSimulacao({ segmento });
  }

  return (
    <header
      ref={cabecalho}
      onBlur={fecharAoSair}
      className="secao-escura sticky top-0 z-50"
    >
      <div
        className={`${classeFaixa} flex h-(--altura-cabecalho) items-center justify-between gap-3`}
      >
        <a
          href={LINK_INICIO.href}
          aria-label="Grupo WR FIAT Consórcios, ir para o início"
          onClick={fechar}
          className="shrink-0"
        >
          <Logo tagline={false} className="sm:text-[1.75rem] xl:text-[2rem] 2xl:text-[2.75rem]" />
        </a>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-8 text-[0.95rem] font-semibold 2xl:gap-10 2xl:text-lg">
            <li>
              <a href={LINK_INICIO.href} className={classeLink}>
                {LINK_INICIO.label}
              </a>
            </li>
            <li ref={areaConsorcios} onBlur={fecharAoSair} className="relative">
              <button
                ref={botaoConsorcios}
                type="button"
                aria-expanded={aberto === "consorcios"}
                aria-controls={idConsorcios}
                onClick={() =>
                  setAberto(aberto === "consorcios" ? null : "consorcios")
                }
                className={`${classeLink} flex cursor-pointer items-center gap-1.5`}
              >
                Consórcios
                <IconChevronBaixo
                  size={16}
                  className={aberto === "consorcios" ? "rotate-180" : ""}
                />
              </button>
              <ul
                id={idConsorcios}
                hidden={aberto !== "consorcios"}
                className="secao-escura absolute left-0 top-full mt-3 min-w-48 rounded-lg border p-1.5 shadow-2xl"
              >
                {SEGMENTOS.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => simular(s.id, botaoConsorcios.current)}
                      className="block w-full cursor-pointer rounded-md px-3 py-2.5 text-left hover:bg-white/10"
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={classeLink}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={LINK_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-red px-5 py-2.5 2xl:py-3"
              >
                <IconWhatsApp size={19} />
                WhatsApp
              </a>
            </li>
          </ul>
        </nav>

        <button
          ref={botaoCelular}
          type="button"
          aria-label="Menu"
          aria-expanded={aberto === "celular"}
          aria-controls={idCelular}
          onClick={() => setAberto(aberto === "celular" ? null : "celular")}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border xl:hidden"
        >
          {aberto === "celular" ? <IconX size={22} /> : <IconMenu size={22} />}
        </button>
      </div>

      {/* Fica sempre no documento (só escondido) e sobreposto à página: assim o
          link clicado ainda navega e fechar o menu não desloca o destino. */}
      <nav
        id={idCelular}
        aria-label="Menu do celular"
        hidden={aberto !== "celular"}
        className="secao-escura absolute inset-x-0 top-full max-h-[calc(100dvh-var(--altura-cabecalho))] overflow-y-auto overscroll-contain border-t shadow-2xl xl:hidden"
      >
        <ul className={`${classeFaixa} flex flex-col gap-1 py-3`}>
          <li>
            <a
              href={LINK_INICIO.href}
              onClick={fechar}
              className={classeItemCelular}
            >
              {LINK_INICIO.label}
            </a>
          </li>
          <li>
            <span id={idGrupo} className="block px-3 pt-3 pb-1 font-semibold">
              Consórcios
            </span>
            <ul
              aria-labelledby={idGrupo}
              className="grid grid-cols-2 gap-2 px-3 pb-2 sm:grid-cols-4"
            >
              {SEGMENTOS.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => simular(s.id, botaoCelular.current)}
                    className="w-full cursor-pointer rounded-lg border px-3 py-3 text-sm font-semibold hover:bg-white/10"
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </li>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={fechar}
                className={classeItemCelular}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="mt-2">
            <a
              href={LINK_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              onClick={fechar}
              className="btn btn-red w-full px-5 py-3"
            >
              <IconWhatsApp size={19} />
              WhatsApp
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
