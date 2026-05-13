# brollopsplattform

AI-driven bröllopsplattform för svenska par som planerar själva.

Projektunderlaget finns i [`docs/`](docs/). Läs i denna ordning innan kodändringar:

1. [`GOALS.md`](docs/GOALS.md)
2. [`PRD.md`](docs/PRD.md)
3. [`STACK.md`](docs/STACK.md)
4. [`AI_RULES.md`](docs/AI_RULES.md)
5. [`IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md)
6. [`TASKS.md`](docs/TASKS.md)

## Lokal setup

Miljön ska använda Node 20 och pnpm.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
```

Databas och externa tjänster konfigureras via `.env`, med nycklar från `.env.example`.
