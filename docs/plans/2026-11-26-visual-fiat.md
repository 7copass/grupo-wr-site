# Plano: novo visual Fiat

Spec: `docs/specs/2026-11-26-visual-fiat.md` · Branch: `visual-fiat`

## Contratos compartilhados (todas as tarefas seguem)

**Âncoras:** `#topo #modelos #simulador #como-funciona #clientes #vantagens #sobre #marcas #faq #contato`

**Cores (CSS vars em `globals.css`):** `--fiat-red #d50a14`, `--creme #faf5ef`,
`--grafite #161616`, `--tinta #1a1a1a`.

**Classes:** `.btn .btn-red` (raio 8px), `.btn-contorno-claro`, `.btn-contorno-red`,
`.secao-clara`, `.secao-escura`, `.risco` (traço vermelho sob título),
`.container-wr`, `.section`. Componente `<Faixas />` para o motivo `///`.
Classes `wr-*` antigas permanecem até a T10.

**`src/lib/tabela.ts`**
```ts
export type SegmentoId = "automovel" | "imovel" | "moto" | "pesado";
export const SEGMENTOS: { id: SegmentoId; label: string }[]; // nesta ordem
export function creditos(s: SegmentoId): number[];           // crescente
export function prazos(s: SegmentoId, credito: number): number[]; // [] = a combinar
export function parcelaOficial(s: SegmentoId, credito: number, prazo: number): number | null;
export function brl(v: number): string;
```
Imóvel: créditos 100000..500000 passo 25000. Moto: 12000..60000 passo 4000.
Ambos sem prazo e sem parcela.

**`src/lib/simulador-eventos.ts`**
```ts
export const EVENTO_SIMULAR = "wr:simular";
export type Modelo = "Strada" | "Pulse" | "Mobi";
export type PedidoSimulacao = { segmento: SegmentoId; modelo?: Modelo };
export function pedirSimulacao(p: PedidoSimulacao): void; // evento + rola até #simulador
```

**API `POST /api/lead`**
Entrada `{ nome, telefone, email?, segmento, modelo?, credito?: number, prazo?: number, origem }`.
A parcela é calculada **no servidor** pela tabela. Resposta `200 { ok: true, entregue: boolean }`
ou `422 { ok: false, error }`. Quando `entregue` for `false`, a tela mostra botão
para abrir o WhatsApp com a mensagem pronta.

**Imagens:** `public/fiat/` descritas em `src/lib/imagens.ts` (`{ src, width, height, alt }`):
`heroStrada, simuladorStrada, modeloStrada, modeloPulse, modeloMobi, bannerFuncionamento, chaveFiat`.

## Tarefas

### T0: Atualizar Next (falhas de segurança)
- Objetivo: `next` e `eslint-config-next` de 16.2.10 para 16.4.6.
- Arquivos: package.json, package-lock.json (e ajustes exigidos pela migração)
- Depende de: nenhuma
- Teste primeiro: `npm audit --omit=dev` mostra o problema antes e some depois.
- Aceite: test, typecheck e build verdes.
- Sensível: sim (falhas críticas do framework no site no ar).

### T1: Tema e peças base
- Arquivos: src/app/globals.css, src/app/layout.tsx, src/components/Faixas.tsx,
  src/components/icons.tsx, src/lib/simulador-eventos.ts, tests/unit/simulador-eventos.test.ts
- Depende de: T0
- Teste primeiro: `pedirSimulacao` dispara o evento com o detalhe e rola a tela.
- Aceite: tokens, classes, ícones (documento, pessoas, chave, seta) disponíveis; site compila.
- Sensível: não.

### T2: Imagens das referências
- Arquivos: public/fiat/*, src/lib/imagens.ts, tests/unit/imagens.test.ts
- Depende de: T0
- Teste primeiro: todo item de `imagens.ts` existe em `public/` com as dimensões declaradas.
- Aceite: recortes sem texto de interface (conferidos olhando cada um).
- Sensível: não.

### T3: Tabela oficial
- Arquivos: src/lib/tabela.ts, tests/unit/tabela.test.ts
- Depende de: T0
- Teste primeiro: todas as linhas do anexo da spec, inclusive 55000/100x = 550.42 e
  200 mil a 240 mil só com 100x.
- Aceite: contrato acima.
- Sensível: não.

### T4: API de contatos
- Arquivos: src/app/api/lead/route.ts, src/lib/whatsapp.ts, tests/unit/api-lead.test.ts
- Depende de: T3
- Teste primeiro: validação (tipos errados, textos longos, quebras de linha), mensagem
  com modelo, prazo e parcela, `entregue:false` quando a API externa falha.
- Aceite: contrato acima, nenhuma chamada real em teste.
- Sensível: sim (entrada pública e API externa).

### T5: Cabeçalho e marca
- Arquivos: src/components/Header.tsx, src/components/Logo.tsx, tests/unit/header.test.tsx
- Depende de: T1
- Teste primeiro: menu Consórcios pede a simulação do segmento; menu do celular abre e fecha.
- Aceite: igual ao topo das referências; teclado funciona.
- Sensível: não.

### T6: Hero e modelos
- Arquivos: src/components/Hero.tsx, src/components/Modelos.tsx, tests/unit/hero-modelos.test.tsx
- Depende de: T1, T2
- Teste primeiro: "Simular Pulse" pede `{ segmento: "automovel", modelo: "Pulse" }`.
- Aceite: R1 e R5.
- Sensível: não.

### T7: Simulador com captura
- Arquivos: src/components/Simulator.tsx, tests/unit/simulador.test.tsx
- Depende de: T1, T2, T3, T4
- Teste primeiro: aviso sem valor/prazo; parcela exata; Imóvel mostra "Parcela sob
  consulta"; envio com o corpo certo; botão de WhatsApp quando `entregue:false`.
- Aceite: R2 e contrato da API.
- Sensível: sim (dados pessoais).

### T8: Como funciona e Clientes
- Arquivos: src/components/Steps.tsx, src/components/Clientes.tsx, tests/unit/funciona-clientes.test.tsx
- Depende de: T1, T2
- Teste primeiro: 3 passos, aviso de sorteio ou lance, 3 espaços de cliente, nenhum depoimento inventado.
- Aceite: R3 e R4.
- Sensível: não.

### T9a: Vantagens, Sobre, Marcas e Dúvidas
- Arquivos: src/components/Conditions.tsx, WhyWR.tsx, Brands.tsx, Faq.tsx, tests/unit/extras.test.tsx
- Depende de: T1
- Teste primeiro: âncoras corretas; acordeão abre e fecha.
- Aceite: estilo claro; faixa de marcas em fundo escuro (os logos foram preparados para ele).
- Sensível: não.

### T9b: Formulário final, rodapé, pop-up e botão flutuante
- Arquivos: src/components/FinalCta.tsx, LeadForm.tsx, Footer.tsx, AuthorizedPopup.tsx,
  WhatsAppFab.tsx, tests/unit/lead-form.test.tsx
- Depende de: T1, T3, T4
- Teste primeiro: validação, envio, botão de WhatsApp quando `entregue:false`, pop-up fecha em 5s.
- Aceite: mesmo estilo; `#contato`.
- Sensível: sim (dados pessoais).

### T10: Montagem, limpeza e E2E
- Arquivos: src/app/page.tsx, remover Testimonials.tsx e src/lib/plans.ts, tests/e2e/fluxo.spec.ts,
  tests/unit/smoke.test.ts
- Depende de: T5, T6, T7, T8, T9a, T9b
- Teste primeiro: E2E modelo → simular → contato (API interceptada) e sem rolagem
  horizontal em 375, 768, 1024, 1280 e 1536.
- Aceite: ordem da spec; test, lint, typecheck, build e E2E verdes.
- Sensível: não.

## Ondas

| Onda | Tarefas |
|---|---|
| 0 | T0 |
| 1 | T1, T2, T3 |
| 2 | T4, T5, T6, T8, T9a |
| 3 | T7, T9b |
| 4 | T10 |
| Fechamento | comparação visual, revisor-codigo, revisor-seguranca |

Nas ondas em paralelo os agentes **não** rodam `npm run build` nem `npm run dev`.
