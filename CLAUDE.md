@AGENTS.md

# Grupo WR (consorcio-wl)

Página de captura de consórcio do Grupo WR. Deploy na Vercel.

## Fluxo de trabalho
Este projeto segue o plugin **setup-inicial**: kickoff para trabalho grande, tudo
testado (o commit é bloqueado se os testes falharem), progresso em `docs/PROGRESSO.md`.

## Comandos
- Rodar local: `npm run dev`
- Testes (unidade + integração): `npm test`
- E2E: `npm run test:e2e`
- Lint / typecheck: `npm run lint` · `npm run typecheck`

## Convenções
- Commits: Conventional Commits, um por tarefa.
- Testes: `tests/unit/` (Vitest) e `tests/e2e/` (Playwright).
- Testes nunca chamam a API real de WhatsApp.
- Segredos só em `.env.local` e na Vercel.

## Documentos
- Specs: `docs/specs/` · Planos: `docs/plans/` · Progresso: `docs/PROGRESSO.md`
