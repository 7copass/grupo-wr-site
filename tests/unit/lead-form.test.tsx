import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AuthorizedPopup from "@/components/AuthorizedPopup";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import LeadForm from "@/components/LeadForm";
import WhatsAppFab from "@/components/WhatsAppFab";
import { site, whatsappLink } from "@/lib/site";

// Nenhum teste deste arquivo chega à rede: o fetch é sempre um dublê.
const fetchFalso = vi.fn<typeof fetch>();

const resposta = (entregue: boolean, status = 200) =>
  new Response(JSON.stringify({ ok: status === 200, entregue }), { status });

beforeEach(() => {
  fetchFalso.mockReset();
  vi.stubGlobal("fetch", fetchFalso);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Classes do visual escuro anterior, que a limpeza do CSS vai remover. */
const CLASSE_ANTIGA =
  /^(panel|panel-glow|metal-text|red-text|grain-bg|chrome-divider|eyebrow|field|reveal|btn-silver|btn-ghost)$|(^|[-:])wr-/;

function classesAntigas(raiz: ParentNode) {
  return [...raiz.querySelectorAll("*")]
    .flatMap((el) => (el.getAttribute("class") ?? "").split(/\s+/))
    .filter((c) => CLASSE_ANTIGA.test(c));
}

const texto = (raiz: Element) => (raiz.textContent ?? "").replace(/\s+/g, " ");

const campo = (nome: string) => screen.getByLabelText<HTMLInputElement>(nome);
const nome = () => campo("Nome");
const telefone = () => campo("WhatsApp");
const email = () => campo("E-mail (opcional)");
const opcao = (rotulo: string) =>
  screen.getByRole<HTMLInputElement>("radio", { name: rotulo });
const botaoEnviar = () =>
  screen.getByRole<HTMLButtonElement>("button", {
    name: /Quero simular agora|Tentar de novo|Enviando/,
  });
const corpoEnviado = (chamada = 0) =>
  JSON.parse(fetchFalso.mock.calls[chamada][1]?.body as string);

const mensagem = (quem: string, interesse: string) =>
  `Olá! Sou ${quem} e quero simular um consórcio de ${interesse} com o Grupo WR.`;

async function preencher() {
  const user = userEvent.setup();
  const tela = render(<LeadForm />);
  await user.type(nome(), "Maria Souza");
  await user.type(telefone(), "93984009798");
  return { user, ...tela };
}

describe("LeadForm", () => {
  it("oferece os quatro segmentos na ordem, com Automóvel marcado", () => {
    render(<LeadForm />);

    const grupo = screen.getByRole("group", {
      name: "O que você quer conquistar?",
    });
    const opcoes = within(grupo).getAllByRole<HTMLInputElement>("radio");
    expect(opcoes.map((o) => o.value)).toEqual([
      "automovel",
      "imovel",
      "moto",
      "pesado",
    ]);
    for (const rotulo of ["Automóvel", "Imóvel", "Moto", "Pesado"]) {
      expect(opcao(rotulo)).toBeDefined();
    }
    expect(opcao("Automóvel").checked).toBe(true);
  });

  it("tem campos rotulados, com tipo e preenchimento automático", () => {
    render(<LeadForm />);

    expect(nome().autocomplete).toBe("name");
    expect(nome().maxLength).toBe(80);
    expect(telefone().autocomplete).toBe("tel-national");
    expect(telefone().type).toBe("tel");
    expect(email().autocomplete).toBe("email");
    expect(email().type).toBe("email");
    expect(email().maxLength).toBe(120);
  });

  it("nunca coloca os dados na URL se for enviado antes de o script carregar", () => {
    const { container } = render(<LeadForm />);

    expect(container.querySelector("form")?.getAttribute("method")).toBe("post");
  });

  it("formata o telefone enquanto o visitante digita", async () => {
    await preencher();

    expect(telefone().value).toBe("(93) 98400-9798");
  });

  it("não envia sem nome e telefone, avisa e foca o primeiro campo errado", async () => {
    const user = userEvent.setup();
    render(<LeadForm />);

    await user.click(botaoEnviar());

    expect(screen.getByRole("alert").textContent).toContain(
      "Preencha seu nome e um WhatsApp válido para continuar.",
    );
    expect(nome().getAttribute("aria-invalid")).toBe("true");
    expect(telefone().getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(nome());
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it.each([
    ["nome de uma letra", " M ", "93984009798", "Nome"],
    ["telefone sem DDD completo", "Maria", "984009798", "WhatsApp"],
  ])("recusa %s", async (_caso, quem, numero, campoErrado) => {
    const user = userEvent.setup();
    render(<LeadForm />);
    await user.type(nome(), quem);
    await user.type(telefone(), numero);

    await user.click(botaoEnviar());

    expect(screen.getByRole("alert")).toBeDefined();
    expect(campo(campoErrado).getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(campo(campoErrado));
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  const AVISO_NOME = "Digite seu nome usando apenas letras e espaços.";
  const AVISO_GERAL =
    "Preencha seu nome e um WhatsApp válido para continuar.";

  it.each([
    ["com número", "Maria 2"],
    ["com símbolo", "Ana (mãe)"],
    ["com cara de endereço de site", "Maria.Souza"],
    ["só de marcadores", "**"],
  ])(
    "nome %s: explica, foca o campo e não envia até a correção",
    async (_caso, quem) => {
      fetchFalso.mockResolvedValue(resposta(true));
      const user = userEvent.setup();
      render(<LeadForm />);
      await user.type(nome(), quem);
      await user.type(telefone(), "93984009798");

      await user.click(botaoEnviar());

      expect(fetchFalso).not.toHaveBeenCalled();
      const aviso = screen.getByRole("alert");
      expect(aviso.textContent).toBe(AVISO_NOME);
      expect(nome().getAttribute("aria-invalid")).toBe("true");
      expect(nome().getAttribute("aria-describedby")).toBe(aviso.id);
      expect(document.activeElement).toBe(nome());
      expect(telefone().getAttribute("aria-invalid")).toBe("false");
      expect(telefone().getAttribute("aria-describedby")).toBeNull();

      await user.clear(nome());
      await user.type(nome(), "Maria Souza");
      expect(screen.queryByRole("alert")).toBeNull();
      await user.click(botaoEnviar());
      expect(fetchFalso).toHaveBeenCalledTimes(1);
    },
  );

  it("com nome e telefone errados, trata primeiro o nome e depois o telefone", async () => {
    const user = userEvent.setup();
    render(<LeadForm />);
    await user.type(nome(), "Maria 2");
    await user.type(telefone(), "984009798");

    await user.click(botaoEnviar());

    const aviso = screen.getByRole("alert");
    expect(aviso.textContent).toBe(AVISO_NOME);
    expect(document.activeElement).toBe(nome());
    expect(telefone().getAttribute("aria-invalid")).toBe("true");
    // O aviso fala do nome: não descreve o campo do telefone.
    expect(telefone().getAttribute("aria-describedby")).toBeNull();

    await user.clear(nome());
    await user.type(nome(), "Maria");

    const geral = screen.getByRole("alert");
    expect(geral.textContent).toBe(AVISO_GERAL);
    expect(telefone().getAttribute("aria-describedby")).toBe(geral.id);
    expect(nome().getAttribute("aria-describedby")).toBeNull();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it.each(["J. Silva", "Maria D\u2019Ávila", "Ana-Clara", "joao_silva"])(
    "envia o nome %s, que o servidor aceita",
    async (quem) => {
      fetchFalso.mockResolvedValue(resposta(true));
      const user = userEvent.setup();
      render(<LeadForm />);
      await user.type(nome(), quem);
      await user.type(telefone(), "93984009798");

      await user.click(botaoEnviar());

      expect(corpoEnviado().nome).toBe(quem);
    },
  );

  it("envia os dados com origem cta-final, sem crédito nem e-mail vazio", async () => {
    fetchFalso.mockResolvedValue(resposta(true));
    const { user } = await preencher();

    await user.click(botaoEnviar());

    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(fetchFalso.mock.calls[0][0]).toBe("/api/lead");
    expect(corpoEnviado()).toEqual({
      nome: "Maria Souza",
      telefone: "(93) 98400-9798",
      segmento: "automovel",
      origem: "cta-final",
    });
  });

  it("envia o segmento escolhido e o e-mail sem espaços sobrando", async () => {
    fetchFalso.mockResolvedValue(resposta(true));
    const { user } = await preencher();
    await user.type(email(), "  maria@exemplo.com ");
    await user.click(opcao("Pesado"));

    await user.click(botaoEnviar());

    expect(corpoEnviado()).toMatchObject({
      email: "maria@exemplo.com",
      segmento: "pesado",
    });
  });

  it("mostra sucesso quando a mensagem é entregue e leva o foco até ele", async () => {
    fetchFalso.mockResolvedValue(resposta(true));
    const { user } = await preencher();
    await user.click(opcao("Moto"));

    await user.click(botaoEnviar());

    const titulo = await screen.findByRole("heading", {
      name: "Recebemos seu contato, Maria!",
    });
    expect(document.activeElement).toBe(titulo);
    const link = screen.getByRole("link", { name: "Falar no WhatsApp agora" });
    expect(link.getAttribute("href")).toBe(
      whatsappLink(mensagem("Maria Souza", "Moto")),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it.each([
    [
      "a API não entrega",
      () => Promise.resolve(resposta(false)),
      "Não conseguimos entregar seus dados à nossa equipe agora.",
    ],
    [
      "a API recusa",
      () => Promise.resolve(resposta(false, 422)),
      "Não foi possível confirmar o envio dos seus dados.",
    ],
    [
      "a rede falha",
      () => Promise.reject(new TypeError("Failed to fetch")),
      "Não foi possível confirmar o envio dos seus dados.",
    ],
  ])(
    "sem sucesso quando %s: explica, oferece o WhatsApp e mantém os dados",
    async (_caso, falhar, explicacao) => {
      fetchFalso.mockImplementation(falhar);
      const { user } = await preencher();
      await user.type(email(), "maria@exemplo.com");
      await user.click(opcao("Imóvel"));

      await user.click(botaoEnviar());

      const alerta = await screen.findByRole("alert");
      expect(alerta.textContent).toContain(explicacao);
      expect(screen.queryByText(/Recebemos seu contato/)).toBeNull();
      const link = screen.getByRole("link", { name: "Enviar pelo WhatsApp" });
      expect(link.getAttribute("href")).toBe(
        whatsappLink(mensagem("Maria Souza", "Imóvel")),
      );
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(nome().value).toBe("Maria Souza");
      expect(telefone().value).toBe("(93) 98400-9798");
      expect(email().value).toBe("maria@exemplo.com");
      expect(opcao("Imóvel").checked).toBe(true);
      expect(botaoEnviar().textContent).toBe("Tentar de novo");
      expect(botaoEnviar().disabled).toBe(false);
    },
  );

  it("permite tentar de novo depois de uma falha", async () => {
    fetchFalso
      .mockResolvedValueOnce(resposta(false))
      .mockResolvedValueOnce(resposta(true));
    const { user } = await preencher();

    await user.click(botaoEnviar());
    await screen.findByRole("alert");
    await user.click(botaoEnviar());

    await screen.findByText(/Recebemos seu contato/);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(corpoEnviado(1)).toEqual(corpoEnviado(0));
  });

  it("não envia duas vezes enquanto o primeiro envio não termina", async () => {
    let responder!: (r: Response) => void;
    fetchFalso.mockImplementation(
      () => new Promise<Response>((resolve) => (responder = resolve)),
    );
    const { user, container } = await preencher();
    const formulario = container.querySelector("form")!;

    // Dois envios no mesmo instante, antes de a tela se atualizar.
    act(() => {
      formulario.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      formulario.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(botaoEnviar().textContent).toBe("Enviando...");
    expect(botaoEnviar().disabled).toBe(true);
    await user.click(botaoEnviar());
    fireEvent.submit(formulario);
    expect(fetchFalso).toHaveBeenCalledTimes(1);

    await act(async () => responder(resposta(true)));
    expect(screen.getByText(/Recebemos seu contato/)).toBeDefined();
  });

  it("tira o aviso de falha enquanto tenta de novo", async () => {
    fetchFalso
      .mockResolvedValueOnce(resposta(false))
      .mockImplementationOnce(() => new Promise<Response>(() => {}));
    const { user } = await preencher();

    await user.click(botaoEnviar());
    await screen.findByRole("alert");
    await user.click(botaoEnviar());

    expect(screen.queryByRole("alert")).toBeNull();
    expect(botaoEnviar().disabled).toBe(true);
  });

  it("não usa as classes do visual anterior", () => {
    const { container } = render(<LeadForm />);

    expect(classesAntigas(container)).toEqual([]);
  });
});

describe("FinalCta", () => {
  it("é a seção #contato escura, com as faixas e o formulário", () => {
    const { container } = render(<FinalCta />);
    const secao = container.firstElementChild as HTMLElement;

    expect(secao.tagName).toBe("SECTION");
    expect(secao.id).toBe("contato");
    expect(secao.classList.contains("secao-escura")).toBe(true);
    expect(container.querySelector(".faixas")).not.toBeNull();
    expect(container.querySelector("form")).not.toBeNull();
  });

  it("mantém os textos", () => {
    const { container } = render(<FinalCta />);

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Dê o primeiro passo rumo à sua conquista",
    );
    for (const trecho of [
      "Agora é a sua vez",
      "Preencha o formulário e um consultor do Grupo WR entra em contato com a melhor proposta para você — sem compromisso.",
      "Simulação gratuita e personalizada",
      "Sem juros e sem entrada",
      "Atendimento 100% digital",
      "Simulação gratuita e sem compromisso",
      "Ao enviar, você concorda em ser contatado pelo Grupo WR. Não enviamos spam. Seus dados estão seguros.",
    ]) {
      expect(texto(container)).toContain(trecho);
    }
  });

  it("não usa as classes do visual anterior", () => {
    const { container } = render(<FinalCta />);

    expect(classesAntigas(container)).toEqual([]);
  });
});

describe("AuthorizedPopup", () => {
  const popup = () => screen.queryByRole("dialog");
  const avancar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it("abre a cada carregamento, com o foco no botão de confirmar", () => {
    const primeira = render(<AuthorizedPopup />);
    const ok = screen.getByRole("button", { name: "OK, entendi" });
    expect(popup()).not.toBeNull();
    expect(document.activeElement).toBe(ok);

    fireEvent.click(ok);
    primeira.unmount();
    render(<AuthorizedPopup />);

    expect(popup()).not.toBeNull();
  });

  it("fecha sozinho em 5s", () => {
    vi.useFakeTimers();
    render(<AuthorizedPopup />);

    avancar(4999);
    expect(popup()).not.toBeNull();

    avancar(1);
    expect(popup()).toBeNull();
  });

  it.each(["OK, entendi", "Fechar"])("fecha no botão %s", (rotulo) => {
    render(<AuthorizedPopup />);

    fireEvent.click(screen.getByRole("button", { name: rotulo }));

    expect(popup()).toBeNull();
  });

  it("fecha com Esc", () => {
    render(<AuthorizedPopup />);

    fireEvent.keyDown(window, { key: "Escape" });

    expect(popup()).toBeNull();
  });

  it("fecha no clique fora, mas não no clique dentro", () => {
    render(<AuthorizedPopup />);

    fireEvent.click(screen.getByRole("heading", { level: 2 }));
    expect(popup()).not.toBeNull();

    fireEvent.click(popup()!);
    expect(popup()).toBeNull();
  });

  it("mantém os textos e os cinco logos, sobre fundo escuro", () => {
    const { container } = render(<AuthorizedPopup />);
    const dialogo = screen.getByRole("dialog", {
      name: "Somos revendedores autorizados",
    });

    expect(dialogo.getAttribute("aria-modal")).toBe("true");
    expect(dialogo.classList.contains("z-[100]")).toBe(true);
    expect(texto(dialogo)).toContain(
      "O Grupo WR é revendedor autorizado das administradoras de consórcio Fiat, Volkswagen, Yamaha, Embracon e Âncora. Negocie com segurança.",
    );
    expect(
      within(dialogo)
        .getAllByRole("img")
        .map((i) => i.getAttribute("alt")),
    ).toEqual([
      "Fiat Consórcio",
      "Consórcio Volkswagen com a Embracon",
      "Yamaha Consórcio",
      "Consórcio Embracon",
      "Âncora Consórcios",
    ]);
    expect(container.querySelector(".secao-escura")).not.toBeNull();
    expect(classesAntigas(container)).toEqual([]);
  });
});

describe("Footer", () => {
  const hrefs = (raiz: Element) =>
    [...raiz.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");

  it("aponta para as âncoras da página nova", () => {
    const { container } = render(<Footer />);

    for (const [rotulo, href] of [
      ["Modelos", "#modelos"],
      ["Simular", "#simulador"],
      ["Como funciona", "#como-funciona"],
      ["Condições", "#vantagens"],
      ["Dúvidas", "#faq"],
      ["Sobre nós", "#sobre"],
      ["Clientes", "#clientes"],
      ["Fale conosco", "#contato"],
    ]) {
      expect(
        screen.getByRole("link", { name: rotulo }).getAttribute("href"),
      ).toBe(href);
    }
    const ancoras = hrefs(container).filter((h) => h.length > 1 && h[0] === "#");
    expect(ancoras).not.toContain("#consorcio");
    expect(ancoras).not.toContain("#depoimentos");
  });

  it("mostra o slogan uma única vez", () => {
    const { container } = render(<Footer />);

    expect(texto(container).split(site.tagline)).toHaveLength(2);
    expect(texto(container)).toContain(
      "Consórcio de imóvel, carro e moto com segurança e transparência.",
    );
  });

  it("mantém o contato, o botão do WhatsApp e o aviso antifraude", () => {
    const { container } = render(<Footer />);

    for (const trecho of [
      site.phoneDisplay,
      site.email,
      site.city,
      "Fique atento contra fraudes!",
      "O Grupo WR NÃO autoriza pagamentos a terceiros. Verifique sempre o nome do beneficiário antes de efetuar qualquer pagamento. Em caso de dúvida, entre em contato pelos nossos canais oficiais.",
    ]) {
      expect(texto(container)).toContain(trecho);
    }
    expect(
      screen
        .getByRole("link", { name: "Fale no WhatsApp" })
        .getAttribute("href"),
    ).toBe(whatsappLink("Olá! Quero falar com o Grupo WR."));
  });

  it("mantém o texto legal exatamente como está", () => {
    const { container } = render(<Footer />);

    expect(texto(container)).toContain(
      `${site.legal.razaoSocial} — CNPJ ${site.legal.cnpj}. Consórcio regido pela Lei nº 11.795/2008 e fiscalizado pelo Banco Central do Brasil. Este site tem caráter informativo; valores e condições são ilustrativos e sujeitos a análise e aprovação.`,
    );
    expect(texto(container)).toContain(
      `© ${new Date().getFullYear()} ${site.name}. Todos os direitos reservados.`,
    );
  });

  it("é escuro e não usa as classes do visual anterior", () => {
    const { container } = render(<Footer />);

    const rodape = container.firstElementChild as HTMLElement;
    expect(rodape.tagName).toBe("FOOTER");
    expect(rodape.classList.contains("secao-escura")).toBe(true);
    expect(classesAntigas(container)).toEqual([]);
  });
});

describe("WhatsAppFab", () => {
  it("abre a conversa e fica abaixo do menu (z-50) e do pop-up", () => {
    render(<WhatsAppFab />);

    const link = screen.getByRole("link", { name: "Falar no WhatsApp" });
    expect(link.getAttribute("href")).toBe(
      whatsappLink("Olá! Quero simular um consórcio com o Grupo WR."),
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.classList.contains("z-40")).toBe(true);
  });
});
