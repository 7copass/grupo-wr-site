import { IconShield, IconSpark, IconWallet } from "./icons";

const stats = [
  { value: "+R$5 mi", label: "já liberados em crédito" },
  { value: "+R$50 mi", label: "em cartas de crédito" },
  { value: "100%", label: "digital e transparente" },
  { value: "8,9/10", label: "avaliação dos clientes" },
];

const pillarIcons = [IconShield, IconSpark, IconWallet];

const pillars = [
  {
    title: "Segurança e credibilidade",
    text: "Operação séria, transparente e acompanhada de perto por especialistas em consórcio.",
  },
  {
    title: "Atendimento humano",
    text: "Um consultor dedicado para te orientar em cada etapa, do primeiro contato à contemplação.",
  },
  {
    title: "Planejamento de verdade",
    text: "Montamos o plano ideal para o seu momento, sem empurrar parcelas que não cabem no seu bolso.",
  },
];

export default function WhyWR() {
  return (
    // Creme um tom mais fechado para separar das seções vizinhas.
    <section id="sobre" className="secao-clara section bg-[#f2eae1]">
      <div className="container-wr">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-fiat">
            Por que Grupo WR
          </p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            Escolha segurança e credibilidade
          </h2>
          <span className="risco mx-auto" aria-hidden="true" />
          <p className="mx-auto mt-6 max-w-2xl text-tinta/75">
            Experiência que ajuda a realizar os planos de milhares de pessoas em
            todo o Brasil. Com a gente, sua jornada é digital e levada a sério.
          </p>
        </div>

        <dl className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            // flex-col-reverse: o número aparece em cima, o rótulo vem antes no HTML.
            <div
              key={s.label}
              className="flex flex-col-reverse justify-end gap-1 rounded-xl border bg-white/80 p-6 text-center shadow-sm"
            >
              <dt className="text-sm text-tinta/75">{s.label}</dt>
              <dd className="text-3xl font-extrabold text-fiat sm:text-4xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {pillars.map((p, idx) => {
            const Icon = pillarIcons[idx];
            return (
              <div
                key={p.title}
                className="rounded-xl border border-t-4 border-t-fiat bg-white/80 p-6 shadow-sm"
              >
                <Icon size={36} className="text-fiat" />
                <h3 className="mt-4 text-lg font-bold leading-snug">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-tinta/75">
                  {p.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
