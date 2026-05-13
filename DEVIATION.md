# DEVIATION

## 2026-05-12 — Tooling saknas i nuvarande Codex-miljo

Planen anger att projektet ska initieras med:

```bash
npx create-next-app@latest brollopsplattform --typescript --tailwind --app --use-pnpm --no-src-dir
```

I den aktuella miljön finns `node`, men `npm`, `npx`, `pnpm`, `corepack` och `git` saknas i PATH. Därför kunde `create-next-app`, dependency install, git init och initial commit inte köras.

Tillfällig åtgärd: en handbyggd Next.js/TypeScript/Tailwind-bas har skapats i samma filstruktur som planen förväntar sig. Den ska valideras med `pnpm install`, `pnpm lint`, `pnpm typecheck` och `pnpm build` så snart Node/npm/pnpm och git finns tillgängliga.

## 2026-05-12 — Node.js-installation avbruten

Ett försök gjordes att installera Node.js LTS via `winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements`. Installern laddades ned, men admin-prompten avbröts och winget returnerade exit code `1602`.

Projektet har därför fortfarande ingen verifierad lokal package manager i PATH.

## 2026-05-12 — Auth.js database sessions och middleware måste valideras

`STACK.md` anger database sessions för Auth.js, medan `IMPLEMENTATION_PLAN.md` kräver `auth.config.ts` för middleware-kompatibilitet. Middleware kan ha runtime-begränsningar som påverkar Prisma/database sessions.

Tillfällig åtgärd: middleware-skelett finns, men auth-gating måste smoke-testas efter dependency install. Om database sessions inte fungerar i middleware behöver vi välja en av två vägar:

1. Flytta den hårda auth-kontrollen till layouts/server routes och låta middleware göra lättare path-routing.
2. Dokumenterat byta sessionsstrategi till JWT, vilket avviker från `STACK.md` och kräver godkännande.
