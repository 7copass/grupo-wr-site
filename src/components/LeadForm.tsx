"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  enviarLead,
  mascaraTelefone,
  type ResultadoEnvio,
} from "@/lib/enviar-lead";
import { AVISO_NOME_INVALIDO, validarNome } from "@/lib/nome";
import { whatsappLink } from "@/lib/site";
import { SEGMENTOS, type SegmentoId } from "@/lib/tabela";
import {
  IconBike,
  IconCar,
  IconCheck,
  IconHome,
  IconTruck,
  IconWhatsApp,
} from "./icons";

const ICONES: Record<SegmentoId, typeof IconCar> = {
  automovel: IconCar,
  imovel: IconHome,
  moto: IconBike,
  pesado: IconTruck,
};

// "erro" inclui o tempo esgotado: não dá para afirmar que o contato não chegou.
const AVISOS_DE_FALHA = {
  nao_entregue: "Não conseguimos entregar seus dados à nossa equipe agora.",
  erro: "Não foi possível confirmar o envio dos seus dados.",
};

type Estado = "preenchendo" | "invalido" | "enviando" | ResultadoEnvio;

const classeRotulo = "mb-1.5 block text-sm font-bold";
// 16px no campo: abaixo disso o iPhone dá zoom ao focar.
const classeCampo =
  "w-full rounded-lg border-2 border-transparent bg-creme px-4 py-3 text-base text-tinta placeholder:text-tinta/60 aria-invalid:border-fiat";

export default function LeadForm() {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [segmento, setSegmento] = useState<SegmentoId>("automovel");
  const [estado, setEstado] = useState<Estado>("preenchendo");
  // O estado só muda na próxima renderização; a trava vale na hora.
  const emEnvio = useRef(false);
  const campoNome = useRef<HTMLInputElement>(null);
  const campoTelefone = useRef<HTMLInputElement>(null);
  const tituloSucesso = useRef<HTMLHeadingElement>(null);
  const id = useId();

  const nomeValido = validarNome(nome) !== null;
  // Preenchido, mas com algo que a API recusa: pede um aviso próprio.
  const nomeRecusado = nome.trim().length >= 2 && !nomeValido;
  const telefoneValido = telefone.replace(/\D/g, "").length >= 10;
  const mostrarInvalido =
    estado === "invalido" && !(nomeValido && telefoneValido);
  const falha = estado === "nao_entregue" || estado === "erro" ? estado : null;
  const idAviso = `${id}-aviso`;

  const mensagem = `Olá! Sou ${nome.trim()} e quero simular um consórcio de ${
    SEGMENTOS.find((s) => s.id === segmento)?.label
  } com o Grupo WR.`;

  // O formulário some no sucesso: o foco vai para a confirmação.
  useEffect(() => {
    if (estado === "entregue") tituloSucesso.current?.focus();
  }, [estado]);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (emEnvio.current) return;
    if (!nomeValido || !telefoneValido) {
      setEstado("invalido");
      (nomeValido ? campoTelefone : campoNome).current?.focus();
      return;
    }

    emEnvio.current = true;
    setEstado("enviando");
    const resultado = await enviarLead({
      nome: nome.trim(),
      telefone,
      email: email.trim() || undefined,
      segmento,
      origem: "cta-final",
    });
    emEnvio.current = false;
    setEstado(resultado);
  }

  if (estado === "entregue") {
    return (
      <div className="py-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-fiat">
          <IconCheck size={28} />
        </div>
        <h3
          ref={tituloSucesso}
          tabIndex={-1}
          className="break-words text-2xl font-extrabold focus:outline-none"
        >
          Recebemos seu contato, {nome.trim().split(/\s+/)[0]}!
        </h3>
        <p className="mt-2 text-white/75">
          Nossa equipe vai falar com você em instantes. Quer adiantar?
        </p>
        <a
          href={whatsappLink(mensagem)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-red mt-5 px-6 py-3"
        >
          <IconWhatsApp size={18} />
          Falar no WhatsApp agora
        </a>
      </div>
    );
  }

  return (
    // method="post": se alguém enviar antes de o script carregar, os dados
    // pessoais não vão parar na URL.
    <form onSubmit={enviar} method="post" noValidate className="space-y-4">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
        Simulação gratuita e sem compromisso
      </p>

      <fieldset className="min-w-0">
        <legend className={classeRotulo}>O que você quer conquistar?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SEGMENTOS.map((s) => {
            const Icone = ICONES[s.id];
            const marcado = segmento === s.id;
            return (
              <label
                key={s.id}
                className={`relative flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white ${
                  marcado ? "border-fiat bg-fiat" : "hover:bg-white/10"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-segmento`}
                  value={s.id}
                  checked={marcado}
                  onChange={() => setSegmento(s.id)}
                  className="sr-only"
                />
                <Icone size={24} />
                {s.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-nome`} className={classeRotulo}>
            Nome
          </label>
          <input
            ref={campoNome}
            id={`${id}-nome`}
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            placeholder="Seu nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            aria-invalid={mostrarInvalido && !nomeValido}
            aria-describedby={
              mostrarInvalido && !nomeValido ? idAviso : undefined
            }
            className={classeCampo}
          />
        </div>
        <div>
          <label htmlFor={`${id}-telefone`} className={classeRotulo}>
            WhatsApp
          </label>
          {/* Sem maxLength: cortaria um número colado antes da máscara. */}
          <input
            ref={campoTelefone}
            id={`${id}-telefone`}
            name="tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            placeholder="(00) 00000-0000"
            value={telefone}
            onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
            aria-invalid={mostrarInvalido && !telefoneValido}
            aria-describedby={
              mostrarInvalido && !telefoneValido && !nomeRecusado
                ? idAviso
                : undefined
            }
            className={classeCampo}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-email`} className={classeRotulo}>
          E-mail (opcional)
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={120}
          placeholder="Seu melhor e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={classeCampo}
        />
      </div>

      {mostrarInvalido && (
        <p
          id={idAviso}
          role="alert"
          className="rounded-lg border border-fiat bg-fiat/15 p-3 text-sm font-semibold"
        >
          {nomeRecusado
            ? AVISO_NOME_INVALIDO
            : "Preencha seu nome e um WhatsApp válido para continuar."}
        </p>
      )}

      {falha && (
        <div className="rounded-lg border border-fiat bg-fiat/15 p-4">
          <p role="alert" className="text-sm font-semibold">
            {AVISOS_DE_FALHA[falha]} Envie a mensagem pronta pelo WhatsApp ou
            tente de novo.
          </p>
          <a
            href={whatsappLink(mensagem)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-contorno-claro mt-3 w-full px-4 py-3 text-sm"
          >
            <IconWhatsApp size={18} />
            Enviar pelo WhatsApp
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={estado === "enviando"}
        className="btn btn-red w-full px-6 py-4 text-lg disabled:opacity-60"
      >
        {estado === "enviando"
          ? "Enviando..."
          : falha
            ? "Tentar de novo"
            : "Quero simular agora"}
      </button>

      <p className="text-center text-xs leading-relaxed text-white/70">
        Ao enviar, você concorda em ser contatado pelo Grupo WR. Não enviamos
        spam. Seus dados estão seguros.
      </p>
    </form>
  );
}
