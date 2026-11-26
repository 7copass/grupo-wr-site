# Progresso do projeto

Registro didático do que foi feito, testado e commitado. A entrada mais recente fica no topo.
Gerado pela skill `setup-inicial:relatorio-didatico`.

<!-- novas entradas abaixo desta linha -->

## 2026-11-26 · Publicação do visual Fiat

### ✅ O que foi feito
- **Site novo no ar**: o visual Fiat foi publicado a pedido do cliente (`main` em `781dd04`), junto com a atualização de segurança do Next.
- **E-mail do rodapé**: deixou de quebrar em duas linhas em telas de 1024px.

### 🧪 Como foi testado
- Antes de publicar: 789 testes de unidade e 25 E2E passando no computador local.
- O CI do GitHub (Linux) apontou 1 falha em 25 no rodapé; a falha foi reproduzida em um teste, corrigida, e os 789 de unidade e 25 E2E passaram.
- Conferido que o endereço oficial já responde com a página nova.
- **Não testado**: o envio real de WhatsApp em produção.

### 🔒 Segurança
- Nenhum segredo nos commits. A correção das falhas do Next passou a valer no site no ar.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| Publicação e correção do rodapé | sessão principal | Sonnet 5.5 | ajuste trivial |

### 📦 Commits
- `777820b` fix: e-mail do rodapé não quebra em duas linhas em 1024px

### ➡️ Próximos passos
- Confirmar um envio real pelo formulário; textos e valor de R$ 55.000 com o cliente; páginas de privacidade; regra no Firewall.

## 2026-11-26 · Fechamento: correções das revisões finais

### ✅ O que foi feito
- **Telefone com +55**: digitar o número com o código do país não gera mais um telefone errado.
- **Sem contato em dobro** quando a pessoa muda a simulação durante o envio.
- **Ícone de moto** redesenhado e código sem uso removido.

### 🧪 Como foi testado
- 110 testes de unidade novos e 4 E2E novos; suíte: 789 de unidade e 25 E2E passando, 0 falhando.
- Tipos e lint passaram; `npm audit --omit=dev` sem vulnerabilidades.

### 🔒 Segurança
- Revisão final: nenhuma vulnerabilidade confirmada.
- **Em aberto**: criar regra de limite de envios no Firewall da Vercel; um domínio de uma letra (ex.: `x.com`) ainda passa no campo nome; faltam as páginas de privacidade e cookies; telefone fixo digitado com 55 e sem "+" ainda sai errado.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| Revisão de código | revisor-codigo | opus | aprovado com ajustes |
| Revisão de segurança | revisor-seguranca | opus | 0 confirmados |
| T13 | executor | sonnet | de primeira |

### 📦 Commits
- `376df4e` fix: telefone com DDI, envio duplicado, ícone de moto e limpeza (T13)

### ➡️ Próximos passos
- Gerar o link de prévia e aguardar a aprovação do cliente antes de publicar na `main`.

## 2026-11-26 · Onda 4: página montada no visual Fiat

### ✅ O que foi feito
- **Página nova montada** na ordem combinada, com o código antigo e os depoimentos fictícios removidos.
- **Nome conferido na tela**: a pessoa é avisada antes de enviar um nome que seria recusado.
- Ainda não publicado: o site no ar não mudou.

### 🧪 Como foi testado
- 63 testes novos de unidade e 21 testes no navegador (E2E); suíte: 679 de unidade e 21 E2E passando, 0 falhando.
- Caminho completo coberto: escolher modelo, simular, ver a parcela, enviar contato (envio simulado) e o caso de falha.
- Sem rolagem horizontal em 375, 768, 1024, 1280 e 1536 de largura. Tipos, lint e build passaram.
- Capturas comparadas com as imagens do cliente.

### 🔒 Segurança
- Os testes nunca enviam WhatsApp de verdade. Revisão final de código e de segurança em andamento.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| T10 | executor | sonnet | de primeira |
| T12 | executor | sonnet | de primeira |

### 📦 Commits
- `6725dc5` fix: valida o nome na tela com a mesma regra do servidor (T12)
- `636d415` feat: monta a página no visual Fiat, remove código antigo e testa o fluxo (T10)

### ➡️ Próximos passos
- Aplicar o que as revisões finais apontarem e gerar o link de prévia.

## 2026-11-26 · Onda 3: simulador, formulário e correções de segurança

### ✅ O que foi feito
- **Simulador novo**: abas, listas de valor e prazo, parcela exata da tabela e pedido de nome e WhatsApp. Imóvel e Moto mostram "Parcela sob consulta".
- **Se o envio falhar**: a tela avisa e oferece o botão que abre o WhatsApp com a mensagem pronta, em vez de mostrar sucesso.
- **Formulário final, rodapé e pop-up** no visual novo.
- **Envio de contatos protegido** contra outros sites, excesso de envios e links no nome.

### 🧪 Como foi testado
- 214 testes novos (unidade e API, sem envio real); suíte completa: 616 passando, 0 falhando em 2 rodadas.
- Checagem de tipos, lint (agora sem erros) e build passaram.

### 🔒 Segurança
- Revisão independente achou 3 problemas na API (envio vindo de outros sites, sem limite de volume, links no nome e e-mail). Os 3 foram corrigidos com testes.
- Nenhum segredo encontrado no histórico do git.
- **Em aberto**: o limite de envios vale por servidor; a proteção forte é uma regra no Firewall da Vercel. Não há proteção contra robôs. Os links de Política de Privacidade e de Cookies não levam a lugar nenhum.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| T7 | executor | sonnet | de primeira |
| T9b | executor | sonnet | de primeira |
| T11 | executor | sonnet | correções da revisão |
| Revisão da API | revisor-seguranca | opus | 3 achados confirmados |

### 📦 Commits
- `1b7b9a1` fix: bloqueia envio de outros sites, limita volume e recusa links em /api/lead (T11)
- `0ec1ef2` feat: simulador por listas com parcela da tabela e captura de contato (T7)
- `9085735` feat: formulário final, rodapé e pop-up no visual novo (T9b)

### ➡️ Próximos passos
- Onda 4: montar a página, limpar o código antigo, validar o nome também na tela e testar o caminho completo no navegador.

## 2026-11-26 · Onda 2: seções do visual novo e envio de contatos

### ✅ O que foi feito
- **Cabeçalho, topo e modelos**: marca "Grupo WR | Fiat Consórcios", menu Consórcios, foto da Strada e cards de Strada, Pulse e Mobi.
- **Como funciona e Clientes**: como nas referências; clientes aparecem como espaços reservados, sem depoimento inventado.
- **Vantagens, Sobre, Marcas e Dúvidas**: redesenhadas, com os mesmos textos.
- **Contatos**: a mensagem no WhatsApp passa a levar modelo, crédito, prazo e parcela, e o site sabe quando o envio falha.
- As seções novas ainda não estão todas montadas na página (isso é a T10).

### 🧪 Como foi testado
- 247 testes novos (unidade e da API, sem envio real); suíte completa: 402 passando, 0 falhando em 3 rodadas seguidas.
- Uma rodada anterior mostrou 1 falha enquanto um agente ainda editava arquivos; não se repetiu.
- Checagem de tipos e build passaram. O lint ainda aponta 1 erro no simulador antigo, que será reescrito.

### 🔒 Segurança
- API de contatos: limite de tamanho, validação de campos, texto do visitante sem quebras de linha, token fora dos logs, sem seguir redirecionamentos. Revisão independente ainda pendente.
- **Em aberto**: não há limite de envios nem proteção contra robôs em `/api/lead`.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| T4 | executor | sonnet | segunda passada para e-mail com `_` e redirecionamento |
| T5 | executor | sonnet | de primeira |
| T6 | executor | sonnet | de primeira |
| T8 | executor | sonnet | de primeira |
| T9a | executor | sonnet | de primeira |

### 📦 Commits
- `b68c6af` feat: contatos com simulação, validação e aviso de entrega (T4)
- `09c8458` feat: cabeçalho Grupo WR e Fiat Consórcios com menu (T5)
- `4672516` feat: topo com a Strada e escolha de modelos (T6)
- `fc9229b` feat: como funciona e clientes no visual novo (T8)
- `68aec59` style: vantagens, sobre, marcas e dúvidas no visual novo (T9a)

### ➡️ Próximos passos
- Onda 3: simulador (T7) e formulário, rodapé e pop-up (T9b); revisão de segurança da API.
- Pendente do cliente: confirmar textos das seções Vantagens, Sobre e Dúvidas (carência, FGTS, formas de pagamento, números).

## 2026-11-26 · Onda 1: tema, fotos e tabela

### ✅ O que foi feito
- **Tabela oficial Fiat**: as parcelas de Automóvel e Pesado agora são exatamente as que o cliente enviou.
- **Tema novo**: cores, fonte, botões e faixas vermelhas prontos para as seções (ainda não montadas no visual novo).
- **Fotos dos carros**: 7 recortes das referências, sem texto da interface.

### 🧪 Como foi testado
- 154 testes novos (unidade); suíte completa: 155 passando, 0 falhando. Checagem de tipos e build passaram.
- Tabela conferida de novo pela sessão principal contra a spec: 23 linhas de automóvel e 45 de pesado, sem divergência.
- Os recortes foram conferidos visualmente.

### 🔒 Segurança
- Nada sensível nesta onda.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| T1 | executor | sonnet | de primeira |
| T2 | executor | sonnet | de primeira; reextraiu o zip porque a pasta temporária havia sumido |
| T3 | executor-rapido | haiku | de primeira |

### 📦 Commits
- `1a3ba26` feat: tabela oficial Fiat de parcelas (T3)
- `dc639ff` feat: tema claro e escuro e peças base do visual Fiat (T1)
- `6b5899e` feat: fotos recortadas das referências (T2)

### ➡️ Próximos passos
- Onda 2: contatos (T4), cabeçalho (T5), topo e modelos (T6), como funciona e clientes (T8), seções extras (T9a).
- Pendente do cliente: confirmar R$ 55.000 em 100x (550,42 ou 500,42).

## 2026-11-26 · Onda 0: atualização de segurança

### ✅ O que foi feito
- **Next atualizado (16.2.10 para 16.4.6)**: corrige as falhas conhecidas da base do site. Só passa a valer no site no ar depois da próxima publicação.

### 🧪 Como foi testado
- Nenhum teste novo; suíte completa: 1 passando, 0 falhando (só confirma o ambiente).
- Montagem do site (build) e checagem de tipos passaram. O agente também abriu o site localmente e conferiu a página, uma imagem e a recusa de um formulário vazio.
- O lint ainda aponta 1 erro antigo no simulador, que será reescrito.

### 🔒 Segurança
- `npm audit --omit=dev`: antes, 3 alertas (2 altos, 1 crítico); depois, 0.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| T0 | executor | sonnet | de primeira |

### 📦 Commits
- `b193c31` fix: atualiza Next para 16.4.6 e corrige falhas de segurança (T0)

### ➡️ Próximos passos
- Onda 1: tema (T1), imagens das referências (T2) e tabela oficial (T3).

## 2026-11-26 · Plano do visual Fiat aprovado

### ✅ O que foi feito
- **Plano salvo**: o trabalho foi dividido em 12 tarefas, em ondas, e você autorizou o início.

### 🧪 Como foi testado
- Commit só de documentação; a suíte (1 teste) passou antes do commit.

### 🔒 Segurança
- Nada sensível neste commit. A atualização do Next está em execução, ainda sem resultado conferido.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| Plano | sessão principal | Sonnet 5.5 | sem subagentes |

### 📦 Commits
- `af56f33` docs: plano do visual Fiat

### ➡️ Próximos passos
- Conferir a atualização do Next (T0) e seguir para tema, fotos e tabela (T1, T2, T3).

## 2026-11-26 · Preparação: testes e spec do visual Fiat

### ✅ O que foi feito
- **Cópia separada para o trabalho**: o visual novo será feito na branch `visual-fiat`, ainda não enviada ao GitHub. O site no ar não mudou.
- **Testes automáticos**: o projeto agora tem como rodar testes, e uma verificação para o GitHub (CI) foi configurada.
- **Spec aprovada**: o que vai mudar no site está escrito em `docs/specs/2026-11-26-visual-fiat.md`.

### 🧪 Como foi testado
- 1 teste novo (unidade); suíte completa: 1 passando, 0 falhando. Ele só confirma que o ambiente funciona e formata valores em reais.
- Checagem de tipos e montagem do site (build) passaram.
- A revisão automática de código (lint) ainda aponta 1 erro e 1 aviso antigos no simulador e no cabeçalho, que serão reescritos.
- Ainda não há teste do caminho completo no navegador (E2E).

### 🔒 Segurança
- Nenhum segredo entrou no commit.
- **Pendente**: o Next 16.2.10, no site no ar, tem falhas de segurança conhecidas (`npm audit`: 2 altas e 1 crítica). A atualização está planejada e ainda não foi feita.

### 🤖 Quem fez
| Tarefa | Agente | Modelo | Observação |
|---|---|---|---|
| Preparação | sessão principal | Sonnet 5.5 | sem subagentes |

### 📦 Commits
- `2f9ec3c` chore: setup inicial do projeto (testes, CI e spec do visual Fiat)

### ➡️ Próximos passos
- Aprovar o plano `docs/plans/2026-11-26-visual-fiat.md` e executar as tarefas, começando pela atualização do Next.
- Confirmar as variáveis do WhatsApp na Vercel, o valor de R$ 55.000 em 100x e enviar fotos de clientes.
