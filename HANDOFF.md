# Handoff — Bröllopsplattform

Datum: 2026-05-12

## Kort läge

Projektet är en ny Next.js/TypeScript-app enligt underlaget i `docs/`.

Det viktigaste att veta: mycket Phase 1-skelett är implementerat, men projektet är inte körbart verifierat ännu eftersom `npm`, `npx`, `pnpm` och `git` saknas i PATH i den aktuella Codex-miljön. Se `DEVIATION.md`.

## Startpunkt

Läs först:

1. `docs/GOALS.md`
2. `docs/PRD.md`
3. `docs/STACK.md`
4. `docs/AI_RULES.md`
5. `docs/IMPLEMENTATION_PLAN.md`
6. `docs/TASKS.md`
7. `DEVIATION.md`

## Vad som är gjort

- Projektstruktur skapad under `brollopsplattform/`.
- Alla kravdokument ligger i `docs/`.
- `package.json`, `tsconfig.json`, ESLint, Prettier, Vitest, Husky/lint-staged och CI-skelett finns.
- `.nvmrc` är satt till Node 20.
- `.env.example` finns.
- Full Prisma-datamodell finns i `prisma/schema.prisma`.
- Prisma singleton finns i `lib/db.ts`.
- Auth.js/Resend-grund finns:
  - `auth.ts`
  - `auth.config.ts`
  - `app/api/auth/[...nextauth]/route.ts`
  - `middleware.ts`
  - `lib/email.ts`
- Behörighetslager finns:
  - `lib/auth/errors.ts`
  - `lib/auth/permissions.ts`
  - `lib/auth/wedding.ts`
  - `lib/api/errors.ts`
- Login-flow är kodmässigt kopplat till Auth.js server action.
- App/public layouts finns.
- Landing-sida finns i `app/(public)/page.tsx`.
- Onboarding steg 1 finns:
  - `lib/onboarding/schema.ts`
  - `app/(app)/onboarding/page.tsx`
  - `app/(app)/onboarding/onboarding-step-one-form.tsx`
  - `app/(app)/onboarding/actions.ts`
  - `POST /api/weddings`
- Invitation-flow finns:
  - Medarbetarsida
  - Create invitation API
  - Revoke invitation API
  - Publik accept-sida
  - Accept invitation API
- Repoägda UI-komponenter finns i `components/ui/`.
- Första permission-test finns i `lib/auth/wedding.test.ts`.

## Viktiga blockerare

1. `git` saknas i PATH.
   - Ingen git init eller commit har kunnat göras.

2. `npm`, `npx`, `pnpm`, `corepack` saknas i PATH.
   - Dependencies är deklarerade men inte installerade.
   - Ingen lockfil finns.
   - Inga riktiga lint/typecheck/test/build-kommandon har kunnat köras.

3. Node.js LTS-installation via winget försöktes, men MSI-installern avbröts med exit code `1602`.

4. Ingen Postgres/Supabase/Neon-databas är skapad.
   - `.env` saknas.
   - `DATABASE_URL` saknas.
   - Ingen Prisma migration är körd.

5. Externa tjänster saknas:
   - Resend-konto/API-nyckel/domän
   - Auth secret
   - Vercel-projekt

## Nästa rekommenderade steg

På en maskin med rätt verktyg:

```bash
cd brollopsplattform
corepack enable
corepack prepare pnpm@9.15.4 --activate
pnpm install
pnpm prisma format
pnpm prisma validate
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Därefter:

```bash
git init
git add .
git commit -m "[Phase 1][Setup] scaffold foundation"
```

Sedan krävs databas och env:

```bash
cp .env.example .env
# Fyll DATABASE_URL, AUTH_SECRET, RESEND_API_KEY, EMAIL_FROM, AUTH_URL
pnpm prisma migrate dev --name init
```

## Extra uppmärksamhet

- `auth.config.ts` + middleware + database sessions måste smoke-testas. Middleware kan ha runtime-begränsningar med Prisma/database sessions.
- Alla wedding-data-API:er ska ha `requireWeddingAccess()` först. Fortsätt vara hård med den regeln.
- Money fields är `Int` i öre, aldrig float.
- AI-output ska inte persisteras direkt som affärsdata.
- `docs/TASKS.md` innehåller aktuell status. `[~]` betyder ofta “kod finns men ej verifierad eftersom pnpm saknas”.

## Statisk kontroll som gjordes

- JSON-konfigar parse:ar.
- Lokala imports kontrollerades med Node REPL och var OK.
- Prisma-schema innehåller 23 modeller.
- Sökning hittade inga `deleteMany`, `DELETE FROM`, `dangerouslySetInnerHTML`, `console.log` eller `Number(` i `app/`, `lib/`, `prisma/`.

