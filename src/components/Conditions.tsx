import Faixas from "./Faixas";
import {
  IconCalendar,
  IconCreditCard,
  IconTrendingDown,
  IconWallet,
} from "./icons";

const items = [
  {
    Icon: IconCreditCard,
    title: "Pague a 1ª parcela como quiser",
    text: "PIX, boleto ou cartão de crédito. Flexibilidade total para começar.",
  },
  {
    Icon: IconCalendar,
    title: "Carência após contemplação",
    text: "Prazo de carência para você se organizar depois de ser contemplado por lance.",
  },
  {
    Icon: IconWallet,
    title: "Use seu FGTS",
    text: "No consórcio de imóveis, utilize o FGTS como lance para acelerar sua contemplação.",
  },
  {
    Icon: IconTrendingDown,
    title: "Sem juros do financiamento",
    text: "Você paga apenas a taxa de administração, muito menor que os juros de um financiamento.",
  },
];

export default function Conditions() {
  return (
    <section id="vantagens" className="secao-clara section">
      <div className="container-wr">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-fiat">
              <Faixas className="h-4" />
              Condições exclusivas
            </p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
              Feitas para você conquistar
            </h2>
            <span className="risco" aria-hidden="true" />
            <p className="mt-6 max-w-md text-tinta/75">
              O consórcio é a forma mais inteligente de planejar uma grande
              compra: você forma uma poupança coletiva, sem os juros de um
              financiamento, e é contemplado por sorteio ou lance.
            </p>

            <div className="mt-8 rounded-xl border bg-white/70 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b pb-4">
                <span className="text-sm text-tinta/70">Financiamento</span>
                <span className="text-sm font-bold text-tinta/70 line-through">
                  Juros altos + entrada
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-4">
                <span className="text-sm font-bold">Consórcio Grupo WR</span>
                <span className="text-sm font-bold text-fiat">
                  Sem juros + sem entrada
                </span>
              </div>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((it) => (
              <li
                key={it.title}
                className="rounded-xl border bg-white/70 p-6 shadow-sm"
              >
                <it.Icon size={36} className="text-fiat" />
                <h3 className="mt-4 text-lg font-bold leading-snug">
                  {it.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-tinta/75">
                  {it.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 text-center text-sm text-tinta/70">
          O Grupo WR não autoriza pagamentos a terceiros. Pagamentos são feitos
          exclusivamente pelos canais oficiais.
        </p>
      </div>
    </section>
  );
}
