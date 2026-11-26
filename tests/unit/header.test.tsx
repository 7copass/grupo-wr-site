import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Header from "@/components/Header";
import Logo from "@/components/Logo";
import { site, whatsappLink } from "@/lib/site";

const SEGMENTOS = [
  ["Automóvel", "automovel"],
  ["Imóvel", "imovel"],
  ["Moto", "moto"],
  ["Pesado", "pesado"],
] as const;

const LINKS = [
  ["Início", "#topo"],
  ["Modelos", "#modelos"],
  ["Vantagens", "#vantagens"],
  ["Sobre o Grupo WR", "#sobre"],
] as const;

const LINK_WHATSAPP = whatsappLink(
  "Olá! Quero saber mais sobre o consórcio do Grupo WR.",
);

/** Detalhes recebidos pelo evento `wr:simular`. */
let pedidos: unknown[] = [];
const ouvinte = (e: Event) => pedidos.push((e as CustomEvent).detail);

beforeEach(() => {
  pedidos = [];
  window.addEventListener("wr:simular", ouvinte);
});

afterEach(() => {
  window.removeEventListener("wr:simular", ouvinte);
  cleanup();
});

function montar() {
  const user = userEvent.setup();
  render(
    <>
      <Header />
      <main>
        <p>Conteúdo da página</p>
        <button type="button">Botão fora do cabeçalho</button>
      </main>
    </>,
  );
  return user;
}

const navPrincipal = () =>
  within(screen.getByRole("navigation", { name: "Principal" }));
const botaoConsorcios = () =>
  navPrincipal().getByRole("button", { name: "Consórcios" });
const itemSuspenso = (nome: string) =>
  navPrincipal().queryByRole("button", { name: nome });

const botaoMenu = () => screen.getByRole("button", { name: "Menu" });
const navCelular = () =>
  screen.queryByRole("navigation", { name: "Menu do celular" });

const expandido = (el: HTMLElement) => el.getAttribute("aria-expanded");

describe("Header: links", () => {
  it("leva a marca ao topo, sem a frase do slogan no cabeçalho", () => {
    montar();

    const marca = screen.getByRole("link", { name: /Grupo WR.*Consórcios/ });

    expect(marca.getAttribute("href")).toBe("#topo");
    expect(screen.queryByText(site.tagline)).toBeNull();
  });

  it.each(LINKS)("o link %s aponta para %s", (nome, ancora) => {
    montar();

    const link = navPrincipal().getByRole("link", { name: nome });

    expect(link.getAttribute("href")).toBe(ancora);
  });

  it("mostra os itens na ordem combinada", () => {
    montar();

    const itens = screen
      .getByRole("navigation", { name: "Principal" })
      .querySelectorAll(":scope > ul > li > a, :scope > ul > li > button");

    expect(Array.from(itens, (i) => i.textContent?.trim())).toEqual([
      "Início",
      "Consórcios",
      "Modelos",
      "Vantagens",
      "Sobre o Grupo WR",
      "WhatsApp",
    ]);
  });

  it("abre o WhatsApp em nova aba, com a mensagem pronta", () => {
    montar();

    const link = navPrincipal().getByRole("link", { name: "WhatsApp" });

    expect(link.getAttribute("href")).toBe(LINK_WHATSAPP);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

describe("Header: menu suspenso Consórcios", () => {
  it("começa fechado e aponta para a lista que controla", () => {
    montar();

    const botao = botaoConsorcios();

    expect(expandido(botao)).toBe("false");
    const lista = document.getElementById(botao.getAttribute("aria-controls")!);
    expect(lista).not.toBeNull();
    expect(lista!.hidden).toBe(true);
    expect(itemSuspenso("Pesado")).toBeNull();
  });

  it("abre por clique com os quatro segmentos, em ordem, e fecha no segundo clique", async () => {
    const user = montar();
    const botao = botaoConsorcios();

    await user.click(botao);

    expect(expandido(botao)).toBe("true");
    const lista = document.getElementById(botao.getAttribute("aria-controls")!)!;
    expect(
      within(lista)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(SEGMENTOS.map(([nome]) => nome));

    await user.click(botao);

    expect(expandido(botao)).toBe("false");
    expect(itemSuspenso("Pesado")).toBeNull();
  });

  it("escolher Pesado pede a simulação de pesado e fecha o menu", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    await user.click(itemSuspenso("Pesado")!);

    expect(pedidos).toStrictEqual([{ segmento: "pesado" }]);
    expect(expandido(botaoConsorcios())).toBe("false");
    expect(itemSuspenso("Pesado")).toBeNull();
    expect(document.activeElement).toBe(botaoConsorcios());
  });

  it.each(SEGMENTOS)("escolher %s pede o segmento %s", async (nome, segmento) => {
    const user = montar();
    await user.click(botaoConsorcios());

    await user.click(itemSuspenso(nome)!);

    expect(pedidos).toStrictEqual([{ segmento }]);
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Espaço", " "],
  ])("funciona só pelo teclado, abrindo com %s", async (_nome, tecla) => {
    const user = montar();
    botaoConsorcios().focus();

    await user.keyboard(tecla);
    expect(expandido(botaoConsorcios())).toBe("true");

    await user.tab();
    expect(document.activeElement).toBe(itemSuspenso("Automóvel"));
    await user.tab();
    await user.keyboard("{Enter}");

    expect(pedidos).toStrictEqual([{ segmento: "imovel" }]);
    expect(expandido(botaoConsorcios())).toBe("false");
  });

  it("fecha com Esc e devolve o foco ao botão", async () => {
    const user = montar();
    await user.click(botaoConsorcios());
    await user.tab();

    await user.keyboard("{Escape}");

    expect(expandido(botaoConsorcios())).toBe("false");
    expect(itemSuspenso("Pesado")).toBeNull();
    expect(document.activeElement).toBe(botaoConsorcios());
    expect(pedidos).toHaveLength(0);
  });

  it("Esc com tudo fechado não rouba o foco", async () => {
    const user = montar();
    const fora = screen.getByRole("button", { name: "Botão fora do cabeçalho" });
    fora.focus();

    await user.keyboard("{Escape}");

    expect(document.activeElement).toBe(fora);
  });

  it("fecha com clique fora", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    await user.click(screen.getByText("Conteúdo da página"));

    expect(expandido(botaoConsorcios())).toBe("false");
  });

  it("fecha com clique em outro ponto do próprio cabeçalho", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    await user.click(navPrincipal().getByRole("link", { name: "Modelos" }));

    expect(expandido(botaoConsorcios())).toBe("false");
  });

  it("fecha quando o foco do teclado sai do menu", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    // Quatro itens e depois o próximo link do cabeçalho.
    for (let i = 0; i < 5; i++) await user.tab();

    expect(document.activeElement).toBe(
      navPrincipal().getByRole("link", { name: "Modelos" }),
    );
    expect(expandido(botaoConsorcios())).toBe("false");
  });

  it("continua aberto quando o foco se perde sem destino (clique no Safari)", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    fireEvent.focusOut(botaoConsorcios(), { relatedTarget: null });

    expect(expandido(botaoConsorcios())).toBe("true");
  });
});

describe("Header: menu do celular", () => {
  it("começa fechado, abre e fecha pelo botão", async () => {
    const user = montar();

    expect(expandido(botaoMenu())).toBe("false");
    expect(navCelular()).toBeNull();

    await user.click(botaoMenu());

    expect(expandido(botaoMenu())).toBe("true");
    expect(navCelular()).not.toBeNull();
    expect(navCelular()!.id).toBe(botaoMenu().getAttribute("aria-controls"));

    await user.click(botaoMenu());

    expect(expandido(botaoMenu())).toBe("false");
    expect(navCelular()).toBeNull();
  });

  it("traz todos os itens, com as âncoras certas", async () => {
    const user = montar();
    await user.click(botaoMenu());
    const menu = within(navCelular()!);

    for (const [nome, ancora] of LINKS) {
      expect(menu.getByRole("link", { name: nome }).getAttribute("href")).toBe(
        ancora,
      );
    }
    expect(menu.getByText("Consórcios")).toBeTruthy();
    for (const [nome] of SEGMENTOS) {
      expect(menu.getByRole("button", { name: nome })).toBeTruthy();
    }
    expect(
      menu.getByRole("link", { name: "WhatsApp" }).getAttribute("href"),
    ).toBe(LINK_WHATSAPP);
  });

  it.each(LINKS)("fecha ao escolher o link %s", async (nome) => {
    const user = montar();
    await user.click(botaoMenu());
    const link = within(navCelular()!).getByRole("link", { name: nome });

    await user.click(link);

    expect(expandido(botaoMenu())).toBe("false");
    expect(navCelular()).toBeNull();
    // O link segue no documento: removê-lo no clique cancelaria a navegação.
    expect(link.isConnected).toBe(true);
  });

  it("fecha ao escolher o WhatsApp", async () => {
    const user = montar();
    await user.click(botaoMenu());
    const link = within(navCelular()!).getByRole("link", { name: "WhatsApp" });
    // O jsdom não navega para outro site.
    const impedir = vi.fn((e: Event) => e.preventDefault());
    link.addEventListener("click", impedir);

    await user.click(link);

    expect(impedir).toHaveBeenCalledTimes(1);
    expect(navCelular()).toBeNull();
  });

  it("escolher um segmento pede a simulação e fecha o menu", async () => {
    const user = montar();
    await user.click(botaoMenu());

    await user.click(
      within(navCelular()!).getByRole("button", { name: "Moto" }),
    );

    expect(pedidos).toStrictEqual([{ segmento: "moto" }]);
    expect(navCelular()).toBeNull();
    expect(document.activeElement).toBe(botaoMenu());
  });

  it("fecha com Esc e devolve o foco ao botão", async () => {
    const user = montar();
    await user.click(botaoMenu());
    await user.tab();

    await user.keyboard("{Escape}");

    expect(navCelular()).toBeNull();
    expect(expandido(botaoMenu())).toBe("false");
    expect(document.activeElement).toBe(botaoMenu());
  });

  it("fecha com clique fora", async () => {
    const user = montar();
    await user.click(botaoMenu());

    await user.click(screen.getByText("Conteúdo da página"));

    expect(navCelular()).toBeNull();
  });

  it("fecha quando o foco do teclado sai do cabeçalho", async () => {
    const user = montar();
    await user.click(botaoMenu());
    within(navCelular()!).getByRole("link", { name: "WhatsApp" }).focus();

    await user.tab();

    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Botão fora do cabeçalho" }),
    );
    expect(navCelular()).toBeNull();
  });

  it("não deixa o menu suspenso aberto junto", async () => {
    const user = montar();
    await user.click(botaoConsorcios());

    await user.click(botaoMenu());

    expect(expandido(botaoConsorcios())).toBe("false");
    expect(expandido(botaoMenu())).toBe("true");
  });
});

describe("Logo", () => {
  it("escreve Grupo WR | FIAT Consórcios, com WR em vermelho", () => {
    const { container } = render(<Logo />);

    expect(container.textContent).toContain("Grupo WR");
    expect(container.textContent).toContain("Consórcios");
    expect(screen.getByRole("img", { name: "FIAT" }).tagName).toBe("svg");
    expect(screen.getByText("WR").className).toContain("text-fiat");
    // A marca é desenhada em texto e SVG, sem arquivo de imagem.
    expect(container.querySelector("img")).toBeNull();
  });

  it("mostra o slogan por padrão (rodapé)", () => {
    render(<Logo />);

    expect(screen.getByText(site.tagline)).toBeTruthy();
  });

  it("esconde o slogan com tagline={false}", () => {
    render(<Logo tagline={false} />);

    expect(screen.queryByText(site.tagline)).toBeNull();
  });

  it("aceita className", () => {
    const { container } = render(<Logo className="minha-classe" />);

    expect((container.firstChild as HTMLElement).classList).toContain(
      "minha-classe",
    );
  });
});
