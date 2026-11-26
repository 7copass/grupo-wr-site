import Faixas from "./Faixas";
import LeadForm from "./LeadForm";
import { IconCheck } from "./icons";

export default function FinalCta() {
  return (
    <section
      id="contato"
      className="secao-escura section relative overflow-hidden border-t"
    >
      <Faixas className="pointer-events-none absolute -bottom-2 -left-6 h-32 opacity-15 sm:h-56" />
      <div className="container-wr relative grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-white/75">
            <Faixas className="h-4" />
            Agora é a sua vez
          </p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            Dê o primeiro passo rumo à sua conquista
          </h2>
          <span className="risco" aria-hidden="true" />
          <p className="mt-6 max-w-md text-white/75">
            Preencha o formulário e um consultor do Grupo WR entra em contato
            com a melhor proposta para você — sem compromisso.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Simulação gratuita e personalizada",
              "Sem juros e sem entrada",
              "Atendimento 100% digital",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 font-semibold">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-fiat">
                  <IconCheck size={15} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-white/5 p-5 shadow-2xl sm:p-8">
          <LeadForm />
        </div>
      </div>
    </section>
  );
}
