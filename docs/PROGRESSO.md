# Progresso do projeto

Registro didático do que foi feito, testado e commitado. A entrada mais recente fica no topo.
Gerado pela skill `setup-inicial:relatorio-didatico`.

<!-- novas entradas abaixo desta linha -->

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
