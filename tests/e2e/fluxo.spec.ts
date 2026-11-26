// Caminho completo da página, no app real (build + start).
// Os testes de tela sempre interceptam /api/lead. Só o teste "API real" chama o
// servidor, que usa as variáveis falsas de WhatsApp do playwright.config.ts.

import { expect, test, type Locator, type Page } from "@playwright/test";

const SECOES = [
  "topo",
  "modelos",
  "simulador",
  "como-funciona",
  "clientes",
  "vantagens",
  "sobre",
  "marcas",
  "faq",
  "contato",
];
const WHATSAPP = "5593984009798";
const COMPUTADOR = { width: 1536, height: 1024 };
const CELULAR = { width: 375, height: 812 };

// Rede de segurança: nada sai para /api/lead sem o teste interceptar de propósito.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/lead", (rota) => rota.abort());
});

async function fecharPopup(page: Page) {
  const popup = page.getByRole("dialog", { name: /Somos revendedores/ });
  const botao = popup.getByRole("button", { name: "OK, entendi" });
  // O foco no botão só acontece com a página já interativa.
  await expect(botao).toBeFocused();
  await botao.click();
  // Prazo menor que os 5s do fechamento automático: quem fechou foi o clique.
  await expect(popup).toBeHidden({ timeout: 2000 });
}

async function abrir(page: Page) {
  await page.goto("/");
  await fecharPopup(page);
}

/** Responde /api/lead no lugar do servidor e guarda o que a página enviou. */
async function interceptarLead(page: Page, entregue: boolean) {
  const envios: { metodo: string; corpo: unknown }[] = [];
  await page.route("**/api/lead", async (rota) => {
    const pedido = rota.request();
    envios.push({ metodo: pedido.method(), corpo: pedido.postDataJSON() });
    await rota.fulfill({ status: 200, json: { ok: true, entregue } });
  });
  return envios;
}

const simulador = (page: Page) => page.locator("#simulador");

const resultado = (page: Page) =>
  simulador(page).getByRole("status", { name: "Resultado da simulação" });

/** Escolhe R$ 100.000,00 em 100 meses e simula. */
async function simularCemMil(page: Page) {
  const area = simulador(page);
  const credito = area.getByLabel("Valor da carta");
  await credito.selectOption("100000");
  await expect(credito.locator("option:checked")).toHaveText(
    /^R\$\s100\.000,00$/,
  );
  const prazo = area.getByLabel("Prazo do plano");
  await prazo.selectOption("100");
  await expect(prazo.locator("option:checked")).toHaveText("100 meses");
  await area.getByRole("button", { name: "Simular agora" }).click();
  await expect(resultado(page)).toContainText(/R\$\s909,86/);
}

async function enviarContato(page: Page) {
  const area = simulador(page);
  await area.getByLabel("Nome", { exact: true }).fill("Maria Teste");
  await area.getByLabel("WhatsApp", { exact: true }).fill("93984000000");
  await area.getByRole("button", { name: "Quero ser atendido" }).click();
}

async function abaMarcada(page: Page, nome: string) {
  await expect(
    simulador(page).getByRole("tab", { name: nome }),
  ).toHaveAttribute("aria-selected", "true");
}

test.describe("caminho modelo, simulação e contato", () => {
  test.use({ viewport: COMPUTADOR });

  test("Simular Pulse leva à parcela da tabela e envia o contato", async ({
    page,
  }) => {
    await abrir(page);
    const envios = await interceptarLead(page, true);

    await page.getByRole("button", { name: "Simular Pulse" }).click();
    await expect(
      simulador(page).getByRole("heading", { name: /Simule sua/ }),
    ).toBeInViewport();
    await abaMarcada(page, "Automóvel");
    await expect(simulador(page).getByText("Modelo: Pulse")).toBeVisible();

    await simularCemMil(page);
    await enviarContato(page);

    await expect(
      simulador(page).getByText("Recebemos seu contato, Maria!"),
    ).toBeVisible();
    expect(envios).toEqual([
      {
        metodo: "POST",
        corpo: {
          nome: "Maria Teste",
          telefone: "(93) 98400-0000",
          segmento: "automovel",
          modelo: "Pulse",
          credito: 100000,
          prazo: 100,
          origem: "simulador",
        },
      },
    ]);
  });

  test("sem entrega, mostra o link do WhatsApp com a mensagem pronta", async ({
    page,
  }) => {
    await abrir(page);
    const envios = await interceptarLead(page, false);

    await simularCemMil(page);
    await enviarContato(page);

    const link = simulador(page).getByRole("link", {
      name: "Abrir conversa no WhatsApp",
    });
    await expect(link).toBeVisible();
    const destino = new URL((await link.getAttribute("href"))!);
    expect(destino.origin + destino.pathname).toBe(
      `https://wa.me/${WHATSAPP}`,
    );
    const mensagem = destino.searchParams.get("text")!.replace(/ /g, " ");
    expect(mensagem).toContain("Nome: Maria Teste");
    expect(mensagem).toContain("Crédito: R$ 100.000,00");
    expect(mensagem).toContain("Prazo: 100 meses");
    expect(mensagem).toContain("Parcela: R$ 909,86");
    await expect(simulador(page).getByText(/Recebemos seu contato/)).toHaveCount(
      0,
    );
    expect(envios).toHaveLength(1);
  });
});

test.describe("menus", () => {
  test("Consórcios > Pesado seleciona a aba do simulador", async ({ page }) => {
    await page.setViewportSize(COMPUTADOR);
    await abrir(page);
    const menu = page.getByRole("navigation", { name: "Principal" });

    await menu.getByRole("button", { name: "Consórcios" }).click();
    await menu.getByRole("button", { name: "Pesado" }).click();

    await abaMarcada(page, "Pesado");
    await expect(
      simulador(page).getByRole("heading", { name: /Simule sua/ }),
    ).toBeInViewport();
    await expect(menu.getByRole("button", { name: "Pesado" })).toBeHidden();
  });

  test("no celular (375px) abre, escolhe o consórcio e navega", async ({
    page,
  }) => {
    await page.setViewportSize(CELULAR);
    await abrir(page);
    const botao = page.getByRole("button", { name: "Menu", exact: true });
    const menu = page.getByRole("navigation", { name: "Menu do celular" });

    await expect(menu).toBeHidden();
    await botao.click();
    await expect(menu).toBeVisible();
    await menu.getByRole("button", { name: "Pesado" }).click();
    await expect(menu).toBeHidden();
    await abaMarcada(page, "Pesado");
    await expect(
      simulador(page).getByRole("heading", { name: /Simule sua/ }),
    ).toBeInViewport();

    await botao.click();
    await menu.getByRole("link", { name: "Vantagens" }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#vantagens$/);
    await expect(
      page.locator("#vantagens").getByRole("heading", { level: 2 }),
    ).toBeInViewport();
  });
});

/** Quanto a página passa da largura da tela. */
const sobraHorizontal = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

test.describe("montagem da página", () => {
  for (const largura of [375, 768, 1024, 1280, 1536]) {
    test(`sem rolagem horizontal em ${largura}px`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await abrir(page);
      await expect(page.locator("main > section")).toHaveCount(SECOES.length);
      // O body esconde a sobra com overflow-x: hidden; aqui ela tem de aparecer.
      await page.addStyleTag({
        content: "html, body { overflow-x: visible !important; }",
      });
      expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0);

      // Com o painel crescido (modelo, resultado, contato e falha de envio).
      await interceptarLead(page, false);
      await page.getByRole("button", { name: "Simular Strada" }).click();
      await simularCemMil(page);
      await enviarContato(page);
      await expect(
        page.getByRole("link", { name: "Abrir conversa no WhatsApp" }),
      ).toBeVisible();
      expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0);
    });
  }

  test("segue a ordem de seções da spec", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("dialog", { name: /Somos revendedores/ }),
    ).toBeVisible();
    const ids = await page
      .locator("main > section")
      .evaluateAll((secoes) => secoes.map((s) => s.id));
    expect(ids).toEqual(SECOES);

    const blocos = await page
      .locator("body > header, body > main, body > footer")
      .evaluateAll((els) => els.map((el) => el.tagName));
    expect(blocos).toEqual(["HEADER", "MAIN", "FOOTER"]);
    await expect(
      page.getByRole("link", { name: "Falar no WhatsApp", exact: true }),
    ).toBeVisible();
  });

  test("todas as âncoras do menu e do rodapé existem", async ({ page }) => {
    await abrir(page);
    const ancoras = (area: string) =>
      page.locator(`${area} a[href^="#"]`).evaluateAll((links) =>
        links
          .map((l) => l.getAttribute("href")!)
          // "#" sozinho: políticas do rodapé, ainda sem página.
          .filter((href) => href !== "#"),
      );
    const doMenu = await ancoras("body > header");
    const doRodape = await ancoras("body > footer");

    expect(new Set(doMenu)).toEqual(
      new Set(["#topo", "#modelos", "#vantagens", "#sobre"]),
    );
    expect(new Set(doRodape)).toEqual(
      new Set([
        "#modelos",
        "#como-funciona",
        "#simulador",
        "#vantagens",
        "#faq",
        "#sobre",
        "#clientes",
        "#contato",
      ]),
    );
    for (const href of new Set(await ancoras("body"))) {
      await expect(page.locator(href), `destino de ${href}`).toHaveCount(1);
    }
  });

  for (const largura of [1536, 1920]) {
    test(`margem esquerda alinhada em ${largura}px`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 1024 });
      await abrir(page);
      const esquerda = async (alvo: Locator) => (await alvo.boundingBox())!.x;
      const titulo = (secao: string) =>
        page.locator(`#${secao}`).getByRole("heading", { level: 2 });
      const base = await esquerda(page.getByRole("heading", { level: 1 }));

      const alvos = {
        marca: page.getByRole("link", { name: /ir para o início/ }),
        simulador: titulo("simulador"),
        comoFunciona: titulo("como-funciona"),
        vantagens: titulo("vantagens"),
        contato: titulo("contato"),
        rodape: page
          .getByRole("contentinfo")
          .getByRole("link", { name: "Fale no WhatsApp" }),
      };
      for (const [nome, alvo] of Object.entries(alvos)) {
        const diferenca = Math.abs((await esquerda(alvo)) - base);
        expect(diferenca, `margem de ${nome}`).toBeLessThanOrEqual(3);
      }
    });
  }

  for (const largura of [375, 768, 1024, 1280, 1536]) {
    test(`botão flutuante não cobre os links do rodapé em ${largura}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await abrir(page);
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      const botao = (await page
        .getByRole("link", { name: "Falar no WhatsApp", exact: true })
        .boundingBox())!;

      const cobertos = await page
        .getByRole("contentinfo")
        .getByRole("link")
        .evaluateAll(
          (links, b) =>
            links
              .filter((link) => {
                const r = link.getBoundingClientRect();
                return (
                  r.right > b.x &&
                  r.left < b.x + b.width &&
                  r.bottom > b.y &&
                  r.top < b.y + b.height
                );
              })
              .map((link) => link.textContent),
          botao,
        );
      expect(cobertos).toEqual([]);
    });
  }

  // A largura mais apertada das quatro colunas do rodapé.
  test("e-mail do rodapé não quebra em duas linhas em 1024px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await abrir(page);
    const email = page
      .getByRole("contentinfo")
      .getByText("grupowrconsorcios@gmail.com");

    const linhas = await email.evaluate(
      (el) =>
        el.getBoundingClientRect().height /
        parseFloat(getComputedStyle(el).lineHeight),
    );
    expect(Math.round(linhas)).toBe(1);
  });

  test("carrega sem erros no console e sem imagem quebrada", async ({
    page,
  }) => {
    await page.setViewportSize(COMPUTADOR);
    const erros: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") erros.push(m.text());
    });
    page.on("pageerror", (e) => erros.push(e.message));

    await abrir(page);
    // Rola por todas as seções para as imagens adiadas carregarem.
    await expect(page.locator("main > section")).toHaveCount(SECOES.length);
    for (const id of SECOES) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    }
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.images]
            .filter((i) => !i.complete || i.naturalWidth === 0)
            .map((i) => i.src),
        ),
      )
      .toEqual([]);
    await page.waitForLoadState("networkidle");

    expect(erros).toEqual([]);
  });
});

test("API real: mesmo origin responde sem entregar; text/plain é recusado", async ({
  request,
  baseURL,
}) => {
  const contato = {
    nome: "Teste Automatico",
    telefone: "(93) 98400-0000",
    segmento: "automovel",
    credito: 100000,
    prazo: 100,
    origem: "e2e",
  };

  const aceito = await request.post("/api/lead", {
    headers: { origin: baseURL!, "content-type": "application/json" },
    data: contato,
  });
  expect(aceito.status()).toBe(200);
  expect(await aceito.json()).toEqual({ ok: true, entregue: false });

  const recusado = await request.post("/api/lead", {
    headers: { origin: baseURL!, "content-type": "text/plain" },
    data: JSON.stringify(contato),
  });
  expect(recusado.status()).toBe(415);
});
