import Logo from "./Logo";
import { site, whatsappLink } from "@/lib/site";
import { IconMail, IconPhone, IconPin, IconShield, IconWhatsApp } from "./icons";

const cols = [
  {
    title: "Consórcio",
    links: [
      { label: "Modelos", href: "#modelos" },
      { label: "Como funciona", href: "#como-funciona" },
      { label: "Simular", href: "#simulador" },
      { label: "Condições", href: "#vantagens" },
      { label: "Dúvidas", href: "#faq" },
    ],
  },
  {
    title: "Grupo WR",
    links: [
      { label: "Sobre nós", href: "#sobre" },
      { label: "Clientes", href: "#clientes" },
      { label: "Fale conosco", href: "#contato" },
    ],
  },
];

const classeTitulo = "text-sm font-bold uppercase tracking-wider";

export default function Footer() {
  return (
    <footer className="secao-escura border-t bg-[#0f0f0f]">
      {/* A folga embaixo impede o botão flutuante de cobrir os últimos links. */}
      <div className="container-wr pt-14 pb-24">
        {/* A coluna de contato tem a largura do conteúdo: o e-mail não quebra. */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_max-content]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-white/70">
              Consórcio de imóvel, carro e moto com segurança e transparência.
            </p>
            <a
              href={whatsappLink("Olá! Quero falar com o Grupo WR.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-red mt-5 px-5 py-3 text-sm"
            >
              <IconWhatsApp size={18} />
              Fale no WhatsApp
            </a>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h3 className={classeTitulo}>{c.title}</h3>
              <ul className="mt-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="inline-block py-1.5 text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="min-w-0">
            <h3 className={classeTitulo}>Contato</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <IconPhone size={16} className="shrink-0 text-fiat" />
                {site.phoneDisplay}
              </li>
              <li className="flex items-center gap-2.5">
                <IconMail size={16} className="shrink-0 text-fiat" />
                <span className="min-w-0 break-all lg:whitespace-nowrap lg:break-normal">
                  {site.email}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <IconPin size={16} className="shrink-0 text-fiat" />
                {site.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 rounded-lg border border-fiat/50 bg-fiat/10 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <IconShield size={18} className="shrink-0 text-fiat" />
            Fique atento contra fraudes!
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/75">
            O Grupo WR NÃO autoriza pagamentos a terceiros. Verifique sempre o
            nome do beneficiário antes de efetuar qualquer pagamento. Em caso de
            dúvida, entre em contato pelos nossos canais oficiais.
          </p>
        </div>

        <div className="mt-8 border-t pt-6 text-xs leading-relaxed text-white/60">
          {/* TODO: ajustar dados legais conforme razão social/CNPJ e se é administradora própria ou representante */}
          {site.legal.razaoSocial} — CNPJ {site.legal.cnpj}. Consórcio regido
          pela Lei nº 11.795/2008 e fiscalizado pelo Banco Central do Brasil.
          Este site tem caráter informativo; valores e condições são
          ilustrativos e sujeitos a análise e aprovação.
          <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {site.name}. Todos os direitos
              reservados.
            </span>
            <span className="flex flex-wrap gap-4">
              <a href="#" className="hover:text-white">
                Política de Privacidade
              </a>
              <a href="#" className="hover:text-white">
                Política de Cookies
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
