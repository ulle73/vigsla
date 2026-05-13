# IMPLEMENTATION_PLAN.md

## Hur denna plan ska användas

Detta dokument bryter ner faserna från `PRD.md` till konkreta, sekventiella implementationssteg. Varje steg är litet nog att en LLM kan utföra det i ett pass utan att förstöra projektet. Stegen har explicita beroenden och tester.

**Regler:**

1. Gör stegen i ordning. Hoppa inte över.
2. Efter varje steg: kör testet i sektionen "Validering". Om det inte passerar, fixa innan nästa steg.
3. Commit per steg. Commit-meddelande: `[Phase X][Step Y] <kort beskrivning>`.
4. Om ett steg avslöjar att planen är fel: stoppa, dokumentera avvikelsen, fråga innan du fortsätter.

## Phase 1: Foundation

### Step 1.1 — Initiera Next.js-projekt

**Beroenden:** Inga.

**Vad:**

- Kör `npx create-next-app@latest brollopsplattform --typescript --tailwind --app --use-pnpm --no-src-dir`
- Initiera git-repo om inte redan gjort
- Lägg till `.nvmrc` med Node 20

**Validering:**

- `pnpm dev` startar utan fel
- `http://localhost:3000` visar default-sida
- `pnpm build` lyckas

### Step 1.2 — Konfigurera TypeScript strict mode och linting

**Beroenden:** 1.1

**Vad:**

- Aktivera alla strict-flaggor i `tsconfig.json`
- Installera och konfigurera Prettier
- Installera och konfigurera ESLint med Next.js + TypeScript-regler
- Lägg till `pnpm format` och `pnpm lint` scripts

**Validering:**

- `pnpm lint` och `pnpm format --check` passerar på initial codebase

### Step 1.3 — Sätt upp Postgres-databas

**Beroenden:** Inga (parallellt med 1.1)

**Vad:**

- Skapa konto på Supabase (eller Neon)
- Skapa projekt med EU-region (Stockholm eller Frankfurt)
- Kopiera DATABASE_URL till lokal `.env`
- Skapa `.env.example` med alla variabelnycklar utan värden

**Validering:**

- `psql $DATABASE_URL -c "SELECT version();"` returnerar Postgres-version

### Step 1.4 — Installera Prisma och skapa schema

**Beroenden:** 1.1, 1.3

**Vad:**

- `pnpm add -D prisma && pnpm add @prisma/client`
- `pnpm dlx prisma init`
- Kopiera komplett schema från `DATA_MODEL.md` till `prisma/schema.prisma`
- Skapa `lib/db.ts` med Prisma client singleton

**Validering:**

- `pnpm prisma format` passerar
- `pnpm prisma validate` passerar

### Step 1.5 — Kör initial migration

**Beroenden:** 1.4

**Vad:**

- `pnpm prisma migrate dev --name init`
- Verifiera att alla 22 tabeller skapas i DB
- Commit migrationsfilen

**Validering:**

- `pnpm prisma studio` öppnas och visar alla tabeller tomma
- Manuell verifikation av schema mot `DATA_MODEL.md`

### Step 1.6 — Installera och konfigurera Auth.js

**Beroenden:** 1.4

**Vad:**

- `pnpm add next-auth@beta @auth/prisma-adapter`
- Skapa `auth.ts` i projektroten enligt mönstret i PRD
- Skapa `app/api/auth/[...nextauth]/route.ts`
- Lägg till `AUTH_SECRET` i .env (`openssl rand -base64 32`)
- Lägg till Auth.js-tabeller i schema om inte redan där, kör ny migration

**Validering:**

- TypeScript kompilerar
- Inga lint-fel

### Step 1.7 — Sätt upp Resend för magic links

**Beroenden:** 1.6

**Vad:**

- Skapa Resend-konto
- Verifiera domän (eller använd sandbox för dev)
- `pnpm add resend`
- Lägg till RESEND_API_KEY i .env
- Konfigurera Resend som provider i `auth.ts`
- Skapa `lib/email.ts` med base email-funktioner

**Validering:**

- Manuell test: trigga signin via dev-flow, verifiera mejl ankommer i sandbox

### Step 1.8 — Skapa login-sida och signin-flow

**Beroenden:** 1.7

**Vad:**

- Skapa `app/login/page.tsx` med email-input och submit
- Skapa `app/login/verify/page.tsx` (visas efter magic link skickas)
- Använd shadcn/ui Button och Input (installera shadcn-cli först)
- Använd Server Action för signin

**Validering:**

- Manuell test: ange email, mottag mejl, klicka länk, blir inloggad

### Step 1.9 — Skapa middleware för auth-skydd

**Beroenden:** 1.6

**Vad:**

- Skapa `middleware.ts` enligt mönstret i konversationen
- Definiera publika paths: `/`, `/login`, `/verktyg`, `/guider`, `/mallar`, `/rsvp`, `/invitations`
- Allt under `/app` och `/admin` kräver auth
- `/admin` kräver dessutom `isStaff`

**Validering:**

- Test: oinloggad besökare till `/app` redirectas till `/login`
- Test: inloggad besökare till `/app` visar app-layout
- Test: icke-staff till `/admin` redirectas till `/app`

### Step 1.10 — Skapa requireWeddingAccess helper

**Beroenden:** 1.6

**Vad:**

- Skapa `lib/auth/wedding.ts` med funktionen enligt mönstret i konversationen
- Definiera `ROLE_PERMISSIONS` med alla fyra roller
- Skapa custom errors: `NotAuthenticatedError`, `NotAMemberError`, `ForbiddenError`
- Skapa wrapper för API routes som hanterar errors enhetligt

**Validering:**

- Unit-test: kalla med olika kombinationer av role, resource, action
- Verifiera att förbjudna kombinationer kastar `ForbiddenError`

### Step 1.11 — Skapa root-layout och navigation

**Beroenden:** 1.8

**Vad:**

- Skapa `app/(public)/layout.tsx` för publika sidor
- Skapa `app/(app)/layout.tsx` för inloggade sidor
- Inkludera basic navigation, logo placeholder, login/logout-knapp
- Använd shadcn/ui-komponenter

**Validering:**

- Visuell verifiering: publika sidor har en layout, app-sidor en annan
- Logout fungerar

### Step 1.12 — Implementera onboarding steg 1 (namn + datum)

**Beroenden:** 1.10, 1.11

**Vad:**

- Skapa `app/(app)/onboarding/page.tsx` med Step 1-formulär
- React Hook Form + Zod-schema från `lib/onboarding/schema.ts`
- API endpoint `POST /api/weddings` som skapar Wedding-rad + OWNER WeddingMember
- Redirect till `/app/[id]/onboarding?step=2` (placeholder för fas 2)

**Validering:**

- Test: fyll i formulär, verifiera Wedding-rad i DB
- Test: verifiera WeddingMember med role=OWNER skapad

### Step 1.13 — Skapa medlemshantering-sida

**Beroenden:** 1.12

**Vad:**

- Skapa `app/(app)/app/[weddingId]/installningar/medarbetare/page.tsx`
- Lista existerande medlemmar (initialt bara OWNER)
- Knapp "Bjud in" som öppnar modal
- Modal med e-post, namn, roll-val
- API endpoint `POST /api/weddings/[id]/invitations`
- Skicka email via Resend med invitation-länk

**Validering:**

- Test: skapa invitation, verifiera Invitation-rad i DB
- Test: verifiera email ankommer med korrekt länk

### Step 1.14 — Implementera invitation acceptance

**Beroenden:** 1.13

**Vad:**

- Skapa `app/invitations/[token]/page.tsx` (publik route)
- Visa wedding-info och föreslagen roll
- Knapp "Acceptera" och "Avvisa"
- Om användaren inte är inloggad: först auth flow, sedan tillbaka till acceptance
- API endpoint `POST /api/invitations/[token]/accept`
- Skapar WeddingMember med `acceptedAt`, raderar Invitation

**Validering:**

- Test end-to-end: OWNER bjuder in, mottagare accepterar, båda ser samma bröllop
- Test: utgången token returnerar fel
- Test: redan-accepterad token kan inte accepteras igen

### Step 1.15 — Skapa CI-pipeline

**Beroenden:** 1.2

**Vad:**

- Skapa `.github/workflows/ci.yml`
- Steg: install deps, lint, typecheck, test, build
- Trigga på push och pull_request

**Validering:**

- CI körs grön på huvudbranchen

### Step 1.16 — Deploya till Vercel

**Beroenden:** 1.15

**Vad:**

- Skapa Vercel-projekt
- Konfigurera env-variabler i Vercel
- Konfigurera pnpm som package manager
- Lägg till Vercel deployment som CI-status check

**Validering:**

- Produktion-URL visar landing-sida
- Auth-flow fungerar i produktion
- Database connection fungerar (testa via signin)

**Phase 1 acceptanskriterier:** Se PRD.md sektion Phase 1.

---

## Phase 2: Core functionality

### Step 2.1 — Bygg AI-orchestreringsbas

**Beroenden:** Phase 1 klar

**Vad:**

- Skapa `lib/ai/client.ts` med Anthropic SDK-wrapper
- Skapa `lib/ai/logging.ts` för AIGeneration-loggning
- Skapa `lib/ai/types.ts` för delade typer
- Skapa `lib/ai/prompts/loader.ts` för att läsa .md-filer
- Skapa `lib/ai/context-builders/wedding-context.ts`

**Validering:**

- Unit-test: skapa mock-orchestrator, verifiera loggning fungerar
- Verifiera kostnadsberäkning är korrekt enligt Anthropic-prislista

### Step 2.2 — Implementera BudgetAllocator

**Beroenden:** 2.1

**Vad:**

- Skapa `lib/ai/schemas/budget.ts` med Zod-scheman
- Skapa `lib/ai/prompts/budget-allocator.md`
- Skapa `lib/ai/orchestrators/budget-allocator.ts`
- Inkludera validation av summa-konsistens
- Auto-retry vid validation failure (max 2 retries)

**Validering:**

- Unit-test: kör med mock-data, verifiera output passerar Zod
- Integration-test: kör mot Anthropic, verifiera realistic output för 96 gäster och 140 000 kr

### Step 2.3 — Bygg budget-UI

**Beroenden:** 2.2

**Vad:**

- Skapa `app/(app)/app/[weddingId]/budget/page.tsx`
- Empty state med "Generera budget"-knapp
- API endpoint `POST /api/weddings/[id]/budget/generate`
- Visa förslag som kort per kategori med rationale
- "Spara"-knapp som persisterar via `POST /api/weddings/[id]/budget`
- Streaming UI under generering

**Validering:**

- Manuell test: generera, redigera, spara budget
- Verifiera BudgetCategory och BudgetItem skapas i DB

### Step 2.4 — Lägg till budget-redigeringsfunktionalitet

**Beroenden:** 2.3

**Vad:**

- Inline-redigering av belopp per item
- Regenerera enskild kategori med prompt
- Lägg till manuell item
- Radera item
- Visa över/under budget-indikator

**Validering:**

- Manuell test alla redigeringsflöden
- Visa varning vid över-budget

### Step 2.5 — Implementera onboarding steg 2-5

**Beroenden:** 2.2 (för steg 5 AI-gen)

**Vad:**

- Bygg ut wizard-flödet från Step 1.12
- Steg 2: gäster + lokal
- Steg 3: budget + prioriteringar
- Steg 4: stil + språk
- Steg 5: AI-genererar budget, checklista, timeline parallellt
- API endpoint `PATCH /api/weddings/[id]/onboarding-step`
- Sätt `onboardingCompletedAt` efter steg 5

**Validering:**

- End-to-end test: nytt par genomför hela onboardingen, landar på fylld dashboard

### Step 2.6 — Implementera ChecklistGenerator

**Beroenden:** 2.1

**Vad:**

- `lib/ai/schemas/checklist.ts`
- `lib/ai/prompts/checklist-generator.md`
- `lib/ai/orchestrators/checklist-generator.ts`
- Output ska innehålla tasks med `weeksBefore` istället för absolut datum

**Validering:**

- Verifiera 20+ tasks genereras för typiskt 12-månaders bröllop
- Verifiera tasks är på svenska och kulturellt relevanta

### Step 2.7 — Bygg checklista-UI

**Beroenden:** 2.6

**Vad:**

- `app/(app)/app/[weddingId]/checklista/page.tsx`
- Lista tasks grupperade per veckor-före
- Markera klar / återställ
- Tilldela till WeddingMember
- Manuellt tillägg av task

**Validering:**

- Test: alla CRUD-operationer på tasks fungerar

### Step 2.8 — Implementera TimelineSeed och körschema-UI

**Beroenden:** 2.1

**Vad:**

- `lib/ai/orchestrators/timeline-seed.ts` (genererar standard-events för bröllopsdagen)
- `app/(app)/app/[weddingId]/korschema/page.tsx`
- Visa events kronologiskt
- Redigera tid, label, audience
- Lägg till manuella events

**Validering:**

- Test: körschema genereras korrekt baserat på `weddingDate`
- Events har korrekta `audience`-värden

### Step 2.9 — Bygg gästhantering — manuell

**Beroenden:** Phase 1 klar

**Vad:**

- `app/(app)/app/[weddingId]/gaster/page.tsx`
- Lista households med expandbar guest-lista
- Skapa nytt household med en eller flera guests
- Redigera household och guests
- Soft delete

**Validering:**

- CRUD på households och guests fungerar
- Soft delete fungerar (visar inte raderade)

### Step 2.10 — Implementera CSV/XLSX-import

**Beroenden:** 2.9

**Vad:**

- `pnpm add papaparse xlsx`
- API endpoint `POST /api/weddings/[id]/guests/import`
- UI för uppladdning, parsing, kolumnmappning
- Detect duplicates
- Bulk-insert med transaction

**Validering:**

- Test: importera fil med 50 rader, verifiera korrekt grupperad i households
- Test: hantera trasig fil med tydligt fel

### Step 2.11 — Implementera GuestRelations

**Beroenden:** 2.9

**Vad:**

- UI för att tagga relationer mellan gäster
- Automatisk skapande av COUPLE-relation för gifta par i samma household
- Manuell tillägg av MUST_SIT_TOGETHER, MUST_SEPARATE etc
- API: `POST /api/weddings/[id]/guest-relations`, DELETE

**Validering:**

- Test: skapa relationer, verifiera normaliserad lagring (lägsta ID först)
- Test: dubblettskydd fungerar

### Step 2.12 — Implementera bordsplacering-grund

**Beroenden:** 2.9

**Vad:**

- `app/(app)/app/[weddingId]/bordsplacering/page.tsx`
- Skapa bord (label, capacity, shape)
- Visa bord visuellt
- Lista gäster utan sittplats
- Drag-and-drop gäst till bord

**Validering:**

- Manuell test: skapa bord, sätt gäster, byt plats

### Step 2.13 — Implementera seating-algoritm

**Beroenden:** 2.12, 2.11

**Vad:**

- `lib/seating/algorithm.ts` med simulated annealing
- Input: guests, tables, relations
- Output: föreslagen Seat-tilldelning
- API: `POST /api/weddings/[id]/seating/suggest`
- Kostnadsfunktion: relations weights, kapacitet, familjenärhet

**Validering:**

- Test med 50 gäster, 8 bord, 5 relations → ger giltig placering inom 5 sekunder
- Verifiera att MUST_SEPARATE faktiskt separeras

### Step 2.14 — Implementera Vendor CRUD

**Beroenden:** Phase 1 klar

**Vad:**

- `app/(app)/app/[weddingId]/leverantorer/page.tsx`
- Lista, skapa, redigera, soft-delete vendors
- Koppla till BudgetItem (utbyggnad av Step 2.4)

**Validering:**

- CRUD fungerar
- Vendor-koppling syns på BudgetItem

### Step 2.15 — Implementera PLAN_LIMITS enforcement

**Beroenden:** 2.1

**Vad:**

- `lib/billing/limits.ts` med PLAN_LIMITS-konstant
- `lib/billing/can.ts` med `canGenerate()`, `canExport()`, `canAddGuest()`
- Kalla `canGenerate()` före varje AI-anrop
- Visa "Limit nådd"-modal med uppgraderingslänk

**Validering:**

- Test: Free tier slår i 20 generations-gräns
- Test: Limit-modal visas korrekt

**Phase 2 acceptanskriterier:** Se PRD.md sektion Phase 2.

---

## Phase 3: UI/UX

### Step 3.1 — Implementera Document-orchestrators

**Beroenden:** Phase 2 klar

**Vad:**

- `lib/ai/orchestrators/invitation-writer.ts`
- `lib/ai/orchestrators/ceremony-program-writer.ts`
- `lib/ai/orchestrators/welcome-letter-writer.ts`
- Varje med eget Zod-schema och prompt
- Strukturerat output (greeting, body, practical, closing etc)

**Validering:**

- Generera varje typ för testbröllop, verifiera kvalitet och struktur

### Step 3.2 — Bygg PDF-rendering

**Beroenden:** 3.1

**Vad:**

- `pnpm add @react-pdf/renderer`
- `lib/pdf/templates/invitation.tsx`
- `lib/pdf/templates/ceremony-program.tsx`
- `lib/pdf/templates/welcome-letter.tsx`
- `lib/pdf/render.ts` som tar Document + Version + Style → PDF buffer
- Upload till storage, returnera signed URL

**Validering:**

- Generera PDF för varje typ, öppna och verifiera visuellt
- Verifiera svenska tecken renderas korrekt

### Step 3.3 — Bygg dokumentstudio-UI

**Beroenden:** 3.2

**Vad:**

- `app/(app)/app/[weddingId]/dokument/page.tsx` — lista
- `app/(app)/app/[weddingId]/dokument/[docId]/page.tsx` — redigera
- Skapa nytt dokument-flöde med typ-val
- Inline-redigering av strukturerade fält
- "Generera utkast" och "Regenerera med ändring"-knappar
- "Förhandsvisa PDF" och "Ladda ner"
- DocumentVersion-historik i sidopanel

**Validering:**

- End-to-end: skapa, generera, redigera, exportera

### Step 3.4 — Integrera Stripe

**Beroenden:** Phase 2 klar

**Vad:**

- `pnpm add stripe`
- Skapa produkter i Stripe Dashboard (Wedding Pass + Premium)
- `lib/billing/stripe.ts`
- API `POST /api/billing/checkout`
- API `POST /api/billing/portal`
- Webhook `POST /api/billing/webhook` med signaturverifikation

**Validering:**

- Genomför testköp i Stripe test mode
- Verifiera webhook uppdaterar Wedding.planTier
- Verifiera kvitto-mejl ankommer

### Step 3.5 — Bygg billing-sida

**Beroenden:** 3.4

**Vad:**

- `app/(app)/app/[weddingId]/billing/page.tsx`
- Visa nuvarande plan
- Visa available plans med pris
- "Uppgradera"-knapp → Stripe Checkout
- "Hantera prenumeration" → Stripe Customer Portal
- Visa fakturahistorik (om subscription)

**Validering:**

- Test: Free → Pass-uppgradering fungerar
- Test: Cancel subscription via portal → planTier sätts korrekt vid period_end

### Step 3.6 — Polera onboarding-UX

**Beroenden:** 3.4

**Vad:**

- Lägg till progress-bar med animation
- Streaming AI-output i steg 5
- Förbättra empty states
- Lägg till "Spara och fortsätt senare"-knapp
- Email-påminnelse efter 3 dagars övergiven onboarding (cron-jobb i fas 4)

**Validering:**

- Visuell QA på desktop och mobil
- Lighthouse Accessibility ≥ 95

### Step 3.7 — Standardisera empty states och loading states

**Beroenden:** Steg ovan

**Vad:**

- Skapa `components/empty-state.tsx`
- Skapa `components/ai-loading.tsx` med streaming-text
- Tillämpa konsekvent över hela appen
- Tomma listor: tydlig CTA
- AI-anrop: beskrivande loading-text

**Validering:**

- Visuell genomgång alla sidor: inga råa "Loading..." eller "No data"

### Step 3.8 — Felhantering och toast-notifications

**Beroenden:** Steg ovan

**Vad:**

- `pnpm add sonner` för toast-notifications
- Global error boundary
- API error handler som mappar HTTP-status till svenska felmeddelanden
- Sentry-integration (light setup, full fas 5)

**Validering:**

- Trigga olika fel manuellt, verifiera vänliga meddelanden

### Step 3.9 — Mobilresponsiv granskning

**Beroenden:** Phase 3 inom synhåll

**Vad:**

- Testa alla sidor i Chrome DevTools mobile-emulator
- Testa på riktig iPhone och Android-device
- Fixa layout-buggar
- Säkerställ touch targets minst 44px

**Validering:**

- Alla sidor användbara på 375px bredd

### Step 3.10 — Tillgänglighetsaudit

**Beroenden:** Phase 3 inom synhåll

**Vad:**

- Kör axe DevTools på alla sidor
- Fixa alla critical och serious issues
- Säkerställ semantisk HTML
- Tab-navigation fungerar genomgående
- Skärmläsare testas på huvudflöden

**Validering:**

- axe-rapport: 0 critical, 0 serious
- Lighthouse Accessibility ≥ 95

**Phase 3 acceptanskriterier:** Se PRD.md sektion Phase 3.

---

## Phase 4: Automation/integrations

### Step 4.1 — Bygg publik landing page

**Beroenden:** Phase 3 klar

**Vad:**

- `app/(public)/page.tsx` med hero, features, social proof, CTA
- Optimera för SEO: meta tags, structured data
- Lighthouse Performance ≥ 90

**Validering:**

- Visuell QA, SEO-meta verifierad

### Step 4.2 — Bygg gratisverktyg: bröllopsbudget

**Beroenden:** Phase 2 klar (BudgetAllocator)

**Vad:**

- `app/(public)/verktyg/brollopsbudget/page.tsx`
- Form: budget, gäster, stil
- Generera förslag (utan login)
- Visa resultat
- Email capture för "Spara denna budget"
- API `POST /api/public/budget-calculator`

**Validering:**

- End-to-end: anonym besökare får budgetförslag och fångas som lead

### Step 4.3 — Bygg gratisverktyg: vigselprogram-generator

**Beroenden:** 3.1

**Vad:**

- `app/(public)/verktyg/vigselprogram-generator/page.tsx`
- Form: par-namn, datum, ceremoni-typ
- Generera program-text
- Email capture för PDF-export

**Validering:**

- End-to-end test

### Step 4.4 — Bygg gratisverktyg: bordsplacering-lite

**Beroenden:** 2.13

**Vad:**

- `app/(public)/verktyg/bordsplacering/page.tsx`
- Form: antal gäster, antal bord
- Generera enkel slumpmässig placering (utan relations)
- Email capture för "Spara och redigera"

**Validering:**

- End-to-end test

### Step 4.5 — Skapa 5 SEO-guider

**Beroenden:** 4.1

**Vad:**

- `app/(public)/guider/[slug]/page.tsx` med MDX-stöd
- Skriv 5 initiala guider:
  - "Så planerar du bröllopet steg för steg"
  - "Vad kostar ett bröllop i Sverige 2026?"
  - "Bordsplacering: regler och tips"
  - "Skriva bröllopsinbjudan: 10 mallar och tips"
  - "Körschema för bröllopsdagen: komplett guide"
- Internlänkning till relevanta verktyg

**Validering:**

- Alla 5 guider publicerade och indexerbara
- Sitemap inkluderar dem

### Step 4.6 — Bygg sitemap och robots.txt

**Beroenden:** 4.5

**Vad:**

- `app/sitemap.ts` — dynamisk sitemap för publika URL:er
- `app/robots.ts`
- Inkludera lastmod-datum

**Validering:**

- Validera sitemap mot xml-schema
- Submita till Google Search Console

### Step 4.7 — Bygg lead capture-system

**Beroenden:** 4.2

**Vad:**

- `lib/leads/` med lead-modell (lägg till i Prisma schema om inte redan)
- API `POST /api/public/lead-capture`
- Skicka welcome-email via Resend
- UTM-tracking

**Validering:**

- Test: lead skapas och welcome-email skickas

### Step 4.8 — Bygg email-sekvenser

**Beroenden:** 4.7

**Vad:**

- `lib/email/templates/` med React Email-templates
- Sekvenser: welcome (efter signup), onboarding incomplete (efter 3 dagar), upgrade reminder (efter 30 dagar Free tier)
- Schemalägg via Vercel Cron eller Inngest

**Validering:**

- Test: trigga varje sekvens manuellt och verifiera email

### Step 4.9 — Implementera cron-jobb

**Beroenden:** Phase 4 inom synhåll

**Vad:**

- Vercel Cron-konfiguration
- Jobb: cleanup expired invitations, RSVP deadline reminders, hard-delete soft-deleted >30 dagar, AIGeneration anonymisering >12 månader

**Validering:**

- Manuell trigger av varje jobb, verifiera korrekt beteende

### Step 4.10 — Bygg admin-panel basversion

**Beroenden:** Phase 4 inom synhåll

**Vad:**

- `app/(admin)/admin/page.tsx` — översikt
- `app/(admin)/admin/weddings/page.tsx` — lista alla bröllop
- `app/(admin)/admin/users/page.tsx` — lista alla användare
- `app/(admin)/admin/ai-generations/page.tsx` — AI-loggar
- Endast access med `User.isStaff = true`

**Validering:**

- Endast staff kan accessa
- Listor visar korrekt data

### Step 4.11 — Lägg till mörkt tema-stöd

**Beroenden:** Phase 4 inom synhåll

**Vad:**

- `pnpm add next-themes`
- Konfigurera Tailwind dark mode
- Definiera dark-token-uppsättning
- Tema-switcher i UI

**Validering:**

- Visuell QA i båda teman

**Phase 4 acceptanskriterier:** Se PRD.md sektion Phase 4.

---

## Phase 5: Testing/polish

### Step 5.1 — Skriv E2E-tester för user flows

**Beroenden:** Phase 4 klar

**Vad:**

- `pnpm add -D @playwright/test`
- Test för flow 1 (skapa projekt)
- Test för flow 2 (bjuda in)
- Test för flow 3 (budget)
- Test för flow 4 (gästimport)
- Test för flow 5 (dokumentexport)
- Test för flow 6 (betalning)

**Validering:**

- Alla 6 tester gröna lokalt och i CI

### Step 5.2 — Säkerhetsrevision

**Beroenden:** Inga (kan göras parallellt)

**Vad:**

- Granska alla `/api/`-endpoints för `requireWeddingAccess`-anrop
- Skapa lint-regel som varnar för missade kontroller
- Verifiera Stripe webhook-signatur i alla scenarier
- Granska för SQL injection (Prisma skyddar men dubbelkolla raw queries)
- Granska för XSS i AI-output som visas direkt

**Validering:**

- Rapport: alla endpoints granskade och dokumenterade

### Step 5.3 — Last-test

**Beroenden:** 5.1

**Vad:**

- Skapa k6 eller Artillery load test scripts
- Simulera 100 samtidiga användare
- Test scenarios: signup, onboarding, budget generation, document export

**Validering:**

- p95 response time < 2s under last
- 0 errors under 5-minuters last-period

### Step 5.4 — Implementera rate limiting

**Beroenden:** 5.3

**Vad:**

- `pnpm add @upstash/ratelimit @upstash/redis` (eller motsvarande)
- Per-användare rate limit på AI-endpoints
- Per-IP rate limit på publika gratisverktyg
- Tydliga 429-responses

**Validering:**

- Test: överskrid limit, verifiera 429
- Test: efter timeout, fungerar igen

### Step 5.5 — Bygg GDPR data export och delete

**Beroenden:** Inga

**Vad:**

- `app/(app)/app/[weddingId]/installningar/data/page.tsx`
- API `POST /api/user/data-export` → JSON download
- API `POST /api/user/data-delete` → hård radering
- Förhindra delete om enda OWNER

**Validering:**

- Test: export ger fullständig data
- Test: delete cascade fungerar

### Step 5.6 — Integrera Sentry

**Beroenden:** Inga

**Vad:**

- `pnpm add @sentry/nextjs`
- Konfigurera för produktion
- Custom error tags: weddingId, feature, planTier

**Validering:**

- Manuellt trigga fel, verifiera fångas i Sentry

### Step 5.7 — Privacy policy och Terms

**Beroenden:** Inga

**Vad:**

- Skriv (eller köp template för) privacy policy enligt GDPR
- Skriv terms of service
- Cookie banner enligt EU-krav
- Publicera på `/integritet` och `/villkor`

**Validering:**

- Granskad av juridisk rådgivare (om möjligt) eller mall från SaaS-leverantör

### Step 5.8 — Backup-rutin verifierad

**Beroenden:** Inga

**Vad:**

- Konfigurera daglig backup i Supabase/Neon
- Test: restore till en testdatabas
- Dokumentera disaster recovery-procedur

**Validering:**

- Restore-test lyckas

**Phase 5 acceptanskriterier:** Se PRD.md sektion Phase 5.

---

## Phase 6: Launch

### Step 6.1 — Produktionsmiljö konfigurerad

**Vad:**

- Custom domain DNS satt
- SSL aktiverat
- Stripe live mode
- Resend live mode (verifierad domän)
- Anthropic API key i prod
- Sentry i prod-mode
- Backup-rutin aktiv

### Step 6.2 — Launch-checklista

**Vad:**

- Kör genom alla user flows i produktion en sista gång
- Verifiera analytics fångar events
- Verifiera Stripe Tax (svensk moms) fungerar
- Verifiera GDPR-compliance: privacy policy, cookie banner, data export/delete

### Step 6.3 — Beta-launch med 10 par

**Vad:**

- Bjud in 10 par manuellt (vänner, första prospekter)
- Onboarda dem personligen
- Samla strukturerad feedback
- Fixa kritiska buggar direkt

### Step 6.4 — Publik launch

**Vad:**

- Annonser i sociala kanaler
- SEO-content publicerad
- Pressmaterial om relevant
- Lansera affiliate-program om relevant

### Step 6.5 — Monitorera första veckan

**Vad:**

- Daily check: Sentry errors, conversion funnel, AI cost, support inbox
- Snabb iteration på upptäckta problem
- Tilldela tid för bug fixes före nya features

**Phase 6 acceptanskriterier:** Se PRD.md sektion Phase 6.
