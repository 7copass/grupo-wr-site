# Progresso do projeto

Registro didático do que foi feito, testado e commitado. A entrada mais recente fica no topo.
Gerado pela skill `setup-inicial:relatorio-didatico`.

<!-- novas entradas abaixo desta linha -->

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
