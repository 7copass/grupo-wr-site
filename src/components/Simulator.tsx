"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  enviarLead,
  escreverNoCampo,
  mascaraTelefone,
  telefoneCompleto,
  type ResultadoEnvio,
} from "@/lib/enviar-lead";
import { IMAGENS } from "@/lib/imagens";
import { AVISO_NOME_INVALIDO, validarNome } from "@/lib/nome";
import {
  EVENTO_SIMULAR,
  type Modelo,
  type PedidoSimulacao,
} from "@/lib/simulador-eventos";
import { whatsappLink } from "@/lib/site";
import {
  brl,
  creditos,
  parcelaOficial,
  prazos,
  SEGMENTOS,
  type SegmentoId,
} from "@/lib/tabela";
import {
  ICONE_DO_SEGMENTO,
  IconChevronBaixo,
  IconWhatsApp,
  IconX,
} from "./icons";

const MODELOS: Modelo[] = ["Strada", "Pulse", "Mobi"];

// Tons do piso na borda esquerda da foto, para o fundo continuar a imagem.
const PISO =
  "linear-gradient(to bottom, #18181a 62%, #3a3638 69%, #524c4b 76%, #554c4c 86%, #3c3738 94%, #322e2f)";

type Campo = "credito" | "prazo";

type Escolha = {
  segmento: SegmentoId;
  modelo?: Modelo;
  credito?: number;
  prazo?: number;
  /** Campo exigido que faltou na última tentativa de simular. */
  faltando?: Campo;
  /** Qualquer mudança na escolha volta para false e esconde o resultado. */
  simulado: boolean;
};

const escolhaNova = (segmento: SegmentoId, modelo?: Modelo): Escolha => ({
  segmento,
  modelo,
  simulado: false,
});

/** Segmentos sem tabela oficial não pedem prazo: é combinado com o consultor. */
const temPrazos = (s: SegmentoId) =>
  creditos(s).some((c) => prazos(s, c).length > 0);

function aplicarPedido(atual: Escolha, pedido: PedidoSimulacao): Escolha {
  const modelo =
    pedido.segmento === "automovel"
      ? MODELOS.find((m) => m === pedido.modelo)
      : undefined;

  if (pedido.segmento !== atual.segmento) {
    return escolhaNova(pedido.segmento, modelo);
  }
  if (modelo === atual.modelo) return atual;
  return { ...atual, modelo, simulado: false };
}

export default function Simulator() {
  const [escolha, setEscolha] = useState<Escolha>(() =>
    escolhaNova("automovel"),
  );
  // Ficam aqui para não se perderem quando a pessoa simula de novo.
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const trava = useTravaDeEnvio();

  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const listaCredito = useRef<HTMLSelectElement>(null);
  const listaPrazo = useRef<HTMLSelectElement>(null);
  const areaResultado = useRef<HTMLDivElement>(null);
  const id = useId();

  const { segmento, modelo, credito, prazo, faltando, simulado } = escolha;
  const segmentoComPrazo = temPrazos(segmento);
  const opcoesPrazo = credito === undefined ? [] : prazos(segmento, credito);
  const parcela =
    credito === undefined || prazo === undefined
      ? null
      : parcelaOficial(segmento, credito, prazo);

  useEffect(() => {
    function aoPedir(e: Event) {
      const pedido = (e as CustomEvent<PedidoSimulacao | null>).detail;
      if (!SEGMENTOS.some((s) => s.id === pedido?.segmento)) return;
      setEscolha((atual) => aplicarPedido(atual, pedido!));
    }
    window.addEventListener(EVENTO_SIMULAR, aoPedir);
    return () => window.removeEventListener(EVENTO_SIMULAR, aoPedir);
  }, []);

  useEffect(() => {
    if (!simulado) return;
    areaResultado.current?.scrollIntoView?.({ block: "nearest" });
  }, [simulado]);

  function trocarSegmento(novo: SegmentoId) {
    if (novo !== segmento) setEscolha(escolhaNova(novo));
  }

  function aoTeclarNaAba(e: KeyboardEvent, indice: number) {
    const total = SEGMENTOS.length;
    const destino = {
      ArrowRight: (indice + 1) % total,
      ArrowLeft: (indice - 1 + total) % total,
      Home: 0,
      End: total - 1,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    trocarSegmento(SEGMENTOS[destino].id);
    abas.current[destino]?.focus();
  }

  function escolherCredito(valor: number) {
    const opcoes = prazos(segmento, valor);
    setEscolha({
      ...escolha,
      credito: valor,
      prazo: opcoes.length === 1 ? opcoes[0] : undefined,
      faltando: undefined,
      simulado: false,
    });
  }

  function escolherPrazo(valor: number) {
    setEscolha({
      ...escolha,
      prazo: valor,
      faltando: undefined,
      simulado: false,
    });
  }

  function removerModelo() {
    setEscolha({ ...escolha, modelo: undefined, simulado: false });
    // O botão some junto com o indicador: o foco segue para o formulário.
    listaCredito.current?.focus();
  }

  function simular(e: FormEvent) {
    e.preventDefault();
    const falta: Campo | undefined =
      credito === undefined
        ? "credito"
        : segmentoComPrazo && prazo === undefined
          ? "prazo"
          : undefined;

    setEscolha({ ...escolha, faltando: falta, simulado: !falta });
    if (falta === "credito") listaCredito.current?.focus();
    if (falta === "prazo") listaPrazo.current?.focus();
  }

  const painelCresceu = simulado || Boolean(modelo || faltando);
  const idPainel = `${id}painel`;
  const idAba = (s: SegmentoId) => `${id}aba-${s}`;

  return (
    <section
      id="simulador"
      aria-labelledby={`${id}titulo`}
      className="secao-escura relative isolate overflow-hidden bg-[#18181a] lg:min-h-[min(61.98vw,952px)]"
    >
      <div className="mx-auto w-full max-w-[1536px] lg:relative">
        <div className="relative z-10 px-4 pt-12 pb-2 sm:px-8 lg:px-[min(2.8vw,43px)] lg:pt-[min(4.69vw,72px)] lg:pb-6">
          <div className="mx-auto w-full max-w-[42.625rem] lg:mx-0 lg:w-[min(44.4vw,682px)]">
            <div className="px-1 lg:pr-0 lg:pl-[min(1.37vw,21px)]">
              <h2
                id={`${id}titulo`}
                className="text-[2.25rem] font-extrabold leading-[1.05] sm:text-5xl sm:leading-[1.02] lg:text-[min(5.84vw,5.6rem)] lg:leading-[0.93] lg:whitespace-nowrap"
              >
                Simule sua <br />
                carta de crédito
              </h2>
              <span
                className="risco lg:w-[min(8.8vw,8.4375rem)]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-7 rounded-[18px] border bg-[#1d1d1f] px-3 pt-3 pb-4 shadow-2xl sm:px-5 sm:pt-5 sm:pb-6 lg:mt-[min(2.34vw,36px)] lg:px-[min(1.3vw,20px)] lg:pt-[min(2vw,31px)] lg:pb-[min(2.28vw,35px)]">
              <div
                role="tablist"
                aria-label="Tipo de consórcio"
                className="grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] rounded-xl border"
              >
                {SEGMENTOS.map((s, i) => {
                  const Icone = ICONE_DO_SEGMENTO[s.id];
                  const ativa = s.id === segmento;
                  return (
                    <button
                      key={s.id}
                      ref={(el) => {
                        abas.current[i] = el;
                      }}
                      id={idAba(s.id)}
                      type="button"
                      role="tab"
                      aria-selected={ativa}
                      aria-controls={idPainel}
                      tabIndex={ativa ? 0 : -1}
                      onClick={() => trocarSegmento(s.id)}
                      onKeyDown={(e) => aoTeclarNaAba(e, i)}
                      className={`flex h-[clamp(4.5rem,6.9vw,6.625rem)] min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 text-[clamp(0.75rem,1.56vw,1.5rem)] font-bold ${
                        ativa
                          ? "-m-px rounded-xl border border-white/20 bg-fiat"
                          : `hover:bg-white/10 ${i > 0 ? "border-l" : ""}`
                      }`}
                    >
                      <Icone
                        strokeWidth={1.5}
                        className="size-[clamp(1.75rem,3.4vw,3.25rem)]"
                      />
                      {s.label}
                    </button>
                  );
                })}
              </div>

              <div
                id={idPainel}
                role="tabpanel"
                aria-labelledby={idAba(segmento)}
              >
                <form noValidate onSubmit={simular}>
                  <div className="px-1 lg:px-[min(1.05vw,16px)]">
                    {modelo && (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-fiat bg-fiat/15 py-1 pr-1 pl-3 font-semibold">
                        <span>Modelo: {modelo}</span>
                        <button
                          type="button"
                          aria-label={`Remover modelo ${modelo}`}
                          onClick={removerModelo}
                          className="flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-white/15"
                        >
                          <IconX size={18} />
                        </button>
                      </div>
                    )}

                    <Lista
                      ref={listaCredito}
                      id={`${id}credito`}
                      rotulo="Valor da carta"
                      aviso={
                        faltando === "credito"
                          ? "Selecione o valor da carta."
                          : undefined
                      }
                      className="mt-5 lg:mt-[min(2vw,31px)]"
                      value={credito ?? ""}
                      onChange={(e) => escolherCredito(Number(e.target.value))}
                    >
                      <option value="" disabled>
                        Selecione o crédito
                      </option>
                      {creditos(segmento).map((c) => (
                        <option key={c} value={c}>
                          {brl(c)}
                        </option>
                      ))}
                    </Lista>

                    <Lista
                      ref={listaPrazo}
                      id={`${id}prazo`}
                      rotulo="Prazo do plano"
                      aviso={
                        faltando === "prazo"
                          ? "Selecione o prazo do plano."
                          : undefined
                      }
                      className="mt-4 lg:mt-[min(1.3vw,20px)]"
                      disabled={!segmentoComPrazo || credito === undefined}
                      value={prazo ?? ""}
                      onChange={(e) => escolherPrazo(Number(e.target.value))}
                    >
                      {segmentoComPrazo ? (
                        <option value="" disabled>
                          Selecione o prazo
                        </option>
                      ) : (
                        <option value="">A combinar com o consultor</option>
                      )}
                      {opcoesPrazo.map((p) => (
                        <option key={p} value={p}>
                          {p} meses
                        </option>
                      ))}
                    </Lista>
                  </div>

                  <div className="mt-6 lg:mt-[min(2.28vw,35px)] lg:px-[min(0.72vw,11px)]">
                    <button
                      type="submit"
                      className="btn btn-red h-[clamp(3.5rem,5.08vw,4.875rem)] w-full text-[clamp(1.125rem,2.2vw,2.125rem)]"
                    >
                      Simular agora
                    </button>
                  </div>
                </form>

                <div
                  ref={areaResultado}
                  className="scroll-mt-(--altura-cabecalho) scroll-mb-4 px-1 lg:px-[min(1.05vw,16px)]"
                >
                  <div
                    role="status"
                    aria-live="polite"
                    aria-label="Resultado da simulação"
                  >
                    {simulado && credito !== undefined && (
                      <Resumo
                        credito={credito}
                        prazo={prazo}
                        parcela={parcela}
                      />
                    )}
                  </div>
                  {simulado && credito !== undefined && (
                    <Contato
                      simulacao={{
                        segmento,
                        modelo,
                        credito,
                        prazo,
                        parcela,
                      }}
                      nome={nome}
                      telefone={telefone}
                      aoMudarNome={setNome}
                      aoMudarTelefone={setTelefone}
                      trava={trava}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* No desktop a foto fica à direita, alinhada ao topo como na
            referência; abaixo disso, vem depois do painel, com o topo cortado.
            Quando o painel cresce além da foto, a base dela esfuma. */}
        <div
          className={`pointer-events-none relative mx-auto max-w-[804px] lg:absolute lg:inset-x-0 lg:top-[calc(-1*min(4.69vw,72px))] lg:h-[min(66.67vw,1024px)] lg:max-w-none ${
            painelCresceu
              ? "lg:[mask-image:linear-gradient(to_bottom,#000_82%,transparent)]"
              : ""
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-[calc(min(52.35vw,804px)*0.94)] left-0 hidden lg:block"
            style={{
              backgroundImage: PISO,
              maskImage:
                "linear-gradient(to right, transparent, rgb(0 0 0 / 0.25) 60%, #000)",
            }}
          />
          <div className="min-[805px]:max-lg:[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] lg:absolute lg:top-0 lg:right-0 lg:w-[min(52.35vw,804px)] lg:[mask-image:linear-gradient(to_right,transparent,#000_4%)] min-[96.0625rem]:[mask-image:linear-gradient(to_right,transparent,#000_4%,#000_90%,transparent)]">
            <Image
              {...IMAGENS.simuladorStrada}
              alt={IMAGENS.simuladorStrada.alt}
              sizes="(min-width: 1536px) 804px, (min-width: 1024px) 53vw, (min-width: 804px) 804px, 100vw"
              className="block h-auto w-full max-lg:aspect-[804/760] max-lg:object-cover max-lg:object-[50%_72%] max-lg:[mask-image:linear-gradient(to_bottom,transparent,#000_16%)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

type ListaProps = ComponentProps<"select"> & {
  id: string;
  rotulo: string;
  aviso?: string;
};

/** Lista clara com rótulo e aviso ligado ao campo. */
function Lista({
  id,
  rotulo,
  aviso,
  className,
  children,
  ...select
}: ListaProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-[clamp(1.0625rem,1.8vw,1.75rem)] font-bold leading-tight lg:mb-[min(0.8vw,12px)]"
      >
        {rotulo}
      </label>
      <div className="relative">
        <select
          {...select}
          id={id}
          aria-invalid={aviso ? true : undefined}
          aria-describedby={aviso ? `${id}-aviso` : undefined}
          className="h-[clamp(3.25rem,4.3vw,4.125rem)] w-full cursor-pointer appearance-none truncate rounded-[10px] bg-[#eeeae6] pr-14 pl-4 text-[clamp(1rem,1.76vw,1.6875rem)] text-[#303030] opacity-100 disabled:cursor-not-allowed aria-invalid:ring-4 aria-invalid:ring-fiat lg:pl-[min(1.43vw,22px)]"
        >
          {children}
        </select>
        <IconChevronBaixo
          strokeWidth={2.25}
          className="pointer-events-none absolute top-1/2 right-4 size-[clamp(1.5rem,2.35vw,2.25rem)] -translate-y-1/2 text-tinta lg:right-[min(1.2vw,18px)]"
        />
      </div>
      {aviso && <Aviso id={`${id}-aviso`}>{aviso}</Aviso>}
    </div>
  );
}

function Aviso({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} role="alert" className="mt-2 font-semibold text-[#ff9ca1]">
      {children}
    </p>
  );
}

type Simulacao = {
  segmento: SegmentoId;
  modelo?: Modelo;
  credito: number;
  prazo?: number;
  /** null: sem parcela na tabela oficial. */
  parcela: number | null;
};

function Resumo({
  credito,
  prazo,
  parcela,
}: Pick<Simulacao, "credito" | "prazo" | "parcela">) {
  return (
    <div className="mt-6 rounded-xl border bg-black/30 p-4 sm:p-5">
      <dl className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <div>
          <dt className="text-sm text-white/70">Crédito</dt>
          <dd className="text-xl font-bold">{brl(credito)}</dd>
        </div>
        <div>
          <dt className="text-sm text-white/70">Prazo</dt>
          <dd className="text-xl font-bold">
            {prazo === undefined
              ? "A combinar com o consultor"
              : `${prazo} meses`}
          </dd>
        </div>
        <div className="border-t pt-4 min-[420px]:col-span-2">
          <dt className="text-sm text-white/70">Parcela</dt>
          <dd className="text-3xl font-extrabold sm:text-4xl">
            {parcela === null ? "Sob consulta" : brl(parcela)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-white/70">
        Valores sujeitos a análise e às condições do grupo.
      </p>
    </div>
  );
}

/** Mensagem que a própria pessoa envia quando o envio automático falha. */
function mensagemPronta(s: Simulacao, nome: string): string {
  return [
    "Olá! Fiz uma simulação no site do Grupo WR e quero falar com um consultor.",
    `Nome: ${nome}`,
    `Tipo: ${SEGMENTOS.find((item) => item.id === s.segmento)?.label}`,
    s.modelo && `Modelo: ${s.modelo}`,
    `Crédito: ${brl(s.credito)}`,
    `Prazo: ${s.prazo === undefined ? "a combinar com o consultor" : `${s.prazo} meses`}`,
    `Parcela: ${s.parcela === null ? "sob consulta" : brl(s.parcela)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Um envio por vez. Fica no Simulator porque o formulário de contato é recriado
 * quando a simulação muda, e a trava precisa continuar valendo.
 */
function useTravaDeEnvio() {
  // O estado só muda na próxima renderização; o ref vale na hora.
  const ocupado = useRef(false);
  const [enviando, setEnviando] = useState(false);

  return {
    enviando,
    /** false: já há um envio em andamento. */
    travar() {
      if (ocupado.current) return false;
      ocupado.current = true;
      setEnviando(true);
      return true;
    },
    liberar() {
      ocupado.current = false;
      setEnviando(false);
    },
  };
}

type ContatoProps = {
  simulacao: Simulacao;
  nome: string;
  telefone: string;
  aoMudarNome: (v: string) => void;
  aoMudarTelefone: (v: string) => void;
  trava: ReturnType<typeof useTravaDeEnvio>;
};

const classeEntrada =
  "h-13 w-full min-w-0 rounded-[10px] bg-[#eeeae6] px-4 text-lg text-tinta placeholder:text-[#666] aria-invalid:ring-4 aria-invalid:ring-fiat";

// É desmontado sempre que a simulação muda, então o resultado do envio nunca
// vale para uma simulação diferente da que foi enviada.
function Contato({
  simulacao,
  nome,
  telefone,
  aoMudarNome,
  aoMudarTelefone,
  trava,
}: ContatoProps) {
  const [envio, setEnvio] = useState<"parado" | ResultadoEnvio>("parado");
  const [erros, setErros] = useState<{ nome?: string; telefone?: string }>({});
  const campoNome = useRef<HTMLInputElement>(null);
  const campoTelefone = useRef<HTMLInputElement>(null);
  const confirmacao = useRef<HTMLDivElement>(null);
  const id = useId();

  const { enviando } = trava;
  const falhou = envio === "nao_entregue" || envio === "erro";

  // O botão de envio some: o foco vai para a confirmação.
  useEffect(() => {
    if (envio === "entregue") confirmacao.current?.focus();
  }, [envio]);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;

    const nomeLimpo = nome.trim();
    const novos = {
      nome:
        nomeLimpo.length < 2
          ? "Informe seu nome."
          : validarNome(nomeLimpo) === null
            ? AVISO_NOME_INVALIDO
            : undefined,
      telefone: telefoneCompleto(telefone)
        ? undefined
        : "Informe um WhatsApp com DDD.",
    };
    setErros(novos);
    if (novos.nome) return campoNome.current?.focus();
    if (novos.telefone) return campoTelefone.current?.focus();

    if (!trava.travar()) return;
    setEnvio("parado"); // tira o aviso da tentativa anterior
    const { segmento, modelo, credito, prazo } = simulacao;
    let resultado: ResultadoEnvio;
    try {
      resultado = await enviarLead({
        nome: nomeLimpo,
        telefone,
        segmento,
        ...(modelo && { modelo }),
        credito,
        ...(prazo !== undefined && { prazo }),
        origem: "simulador",
      });
    } catch {
      resultado = "erro";
    }
    trava.liberar();
    setEnvio(resultado);
  }

  if (envio === "entregue") {
    return (
      <div
        ref={confirmacao}
        tabIndex={-1}
        className="mt-4 rounded-xl border border-fiat bg-fiat/15 p-4 sm:p-5"
      >
        <p className="text-xl font-extrabold break-words">
          Recebemos seu contato, {nome.trim().split(/\s+/)[0]}!
        </p>
        <p className="mt-1 text-white/85">
          Um consultor do Grupo WR vai falar com você pelo WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={enviar} className="mt-6">
      <p className="text-xl font-extrabold">Fale com um consultor</p>

      <label htmlFor={`${id}nome`} className="mt-3 mb-1.5 block font-bold">
        Nome
      </label>
      <input
        ref={campoNome}
        id={`${id}nome`}
        name="nome"
        type="text"
        autoComplete="name"
        maxLength={80}
        placeholder="Seu nome"
        readOnly={enviando}
        value={nome}
        onChange={(e) => {
          aoMudarNome(e.target.value);
          setErros((atual) => ({ ...atual, nome: undefined }));
        }}
        aria-invalid={erros.nome ? true : undefined}
        aria-describedby={erros.nome ? `${id}nome-aviso` : undefined}
        className={classeEntrada}
      />
      {erros.nome && <Aviso id={`${id}nome-aviso`}>{erros.nome}</Aviso>}

      <label htmlFor={`${id}telefone`} className="mt-3 mb-1.5 block font-bold">
        WhatsApp
      </label>
      <input
        ref={campoTelefone}
        id={`${id}telefone`}
        name="telefone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="(00) 00000-0000"
        readOnly={enviando}
        value={telefone}
        onChange={(e) => {
          const valor = mascaraTelefone(e.target.value);
          escreverNoCampo(e.target, valor);
          aoMudarTelefone(valor);
          setErros((atual) => ({ ...atual, telefone: undefined }));
        }}
        aria-invalid={erros.telefone ? true : undefined}
        aria-describedby={erros.telefone ? `${id}telefone-aviso` : undefined}
        className={classeEntrada}
      />
      {erros.telefone && (
        <Aviso id={`${id}telefone-aviso`}>{erros.telefone}</Aviso>
      )}

      {falhou && (
        <div className="mt-4 rounded-xl border border-fiat bg-fiat/15 p-4">
          <p role="alert" className="font-semibold">
            Não foi possível enviar seus dados automaticamente. Abra a conversa
            no WhatsApp: a mensagem já vai pronta, é só enviar.
          </p>
          <a
            href={whatsappLink(mensagemPronta(simulacao, nome.trim()))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-red mt-3 min-h-14 w-full px-3 text-base sm:text-lg"
          >
            <IconWhatsApp size={20} />
            Abrir conversa no WhatsApp
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className={`btn mt-4 min-h-14 w-full px-3 text-lg disabled:opacity-60 ${
          falhou ? "btn-contorno-claro" : "btn-red"
        }`}
      >
        {enviando
          ? "Enviando..."
          : falhou
            ? "Tentar enviar novamente"
            : "Quero ser atendido"}
      </button>

      <p className="mt-3 text-center text-sm text-white/70">
        Ao enviar, você concorda em ser contatado pelo Grupo WR.
      </p>
    </form>
  );
}
