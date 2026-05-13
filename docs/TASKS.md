# TASKS.md

Konkret checklista för implementation. Markera tasks som klara med `[x]`. Lägg inte till nya tasks här utan att först ha förankrat dem i `PRD.md` eller `IMPLEMENTATION_PLAN.md`.

**Konvention:**

- `[ ]` = inte påbörjad
- `[~]` = pågående
- `[x]` = klar
- `[!]` = blockerad (notera blockage i kommentar)

## Phase 1: Foundation

### Setup

- [!] Skapa Git-repo och initial commit av docs/ — blockerat: `git` saknas i PATH i nuvarande miljö
- [!] `npx create-next-app@latest brollopsplattform --typescript --tailwind --app --use-pnpm --no-src-dir` — blockerat: `npm`/`npx`/`pnpm` saknas; handbyggd scaffold skapad, se `DEVIATION.md`
- [x] Lägg till `.nvmrc` med `20`
- [x] Aktivera strict mode i `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- [~] Installera och konfigurera Prettier (`pnpm add -D prettier`) — dependency deklarerad och config skapad; installation/validering väntar på pnpm
- [~] Konfigurera ESLint med Next.js + TypeScript-regler — dependency deklarerad och config skapad; installation/validering väntar på pnpm
- [x] Lägg till scripts: `format`, `lint`, `typecheck`
- [~] Lägg till Husky + lint-staged för pre-commit hooks — config skapad; installation/validering väntar på pnpm

### Databas

- [ ] Skapa Supabase- eller Neon-projekt med EU-region
- [ ] Lägg till `DATABASE_URL` i `.env`
- [x] Skapa `.env.example` med alla nycklar utan värden
- [~] `pnpm add -D prisma && pnpm add @prisma/client` — dependencies deklarerade; installation väntar på pnpm
- [!] `pnpm dlx prisma init` — blockerat: pnpm saknas; `prisma/schema.prisma` skapad manuellt
- [x] Kopiera komplett schema från `DATA_MODEL.md` till `prisma/schema.prisma`
- [x] Skapa `lib/db.ts` med Prisma client singleton
- [ ] `pnpm prisma migrate dev --name init`
- [ ] Verifiera alla 22 tabeller i Prisma Studio

### Auth.js

- [~] `pnpm add next-auth@beta @auth/prisma-adapter` — dependencies deklarerade; installation väntar på pnpm
- [ ] Generera `AUTH_SECRET` med `openssl rand -base64 32`, lägg i `.env`
- [x] Skapa `auth.ts` i projektroten
- [x] Skapa `app/api/auth/[...nextauth]/route.ts`
- [x] Skapa `auth.config.ts` för middleware-kompatibilitet
- [~] Inkludera Account, Session, VerificationToken i Prisma schema och migrera — schema klart; migration väntar på DB/pnpm

### Resend

- [ ] Skapa Resend-konto
- [ ] Verifiera domän (eller använd onboarding@resend.dev för dev)
- [~] `pnpm add resend` — dependency deklarerad; installation väntar på pnpm
- [ ] Lägg till `RESEND_API_KEY` i `.env`
- [x] Skapa `lib/email.ts` med base email-funktioner
- [x] Konfigurera Resend som provider i `auth.ts`

### shadcn/ui

- [!] `pnpm dlx shadcn@latest init` med svensk locale-default — blockerat: pnpm saknas; repoägda bas-komponenter skapade manuellt
- [~] Installera baskomponenter: button, input, label, dialog, dropdown-menu, toast (sonner), form, card, badge — button/input/label/dialog/dropdown-menu/form/card/badge finns; sonner väntar på pnpm
- [x] Skapa `components/ui/` (auto-genereras av shadcn)
- [x] Skapa designtokens-fil med svensk-anpassade färger

### Auth-flow

- [x] Skapa `app/login/page.tsx` med email-input
- [x] Skapa `app/login/verify/page.tsx`
- [x] Skapa Server Action för signin
- [ ] Manuell test: signin via magic link slutförs

### Middleware och behörighet

- [x] Skapa `middleware.ts` enligt PRD-mönstret
- [x] Definiera publika och privata routes
- [x] Skapa `lib/auth/wedding.ts` med `requireWeddingAccess()`
- [x] Definiera `ROLE_PERMISSIONS`-konstanten
- [x] Skapa custom errors: `NotAuthenticatedError`, `NotAMemberError`, `ForbiddenError`
- [x] Skapa API error handler-wrapper

### Layouts

- [x] Skapa `app/(public)/layout.tsx`
- [x] Skapa `app/(app)/layout.tsx`
- [x] Inkludera nav med logo placeholder, login/logout
- [x] Skapa basic landing-sida på `app/(public)/page.tsx`

### Onboarding steg 1

- [~] Skapa `lib/onboarding/schema.ts` med Zod-scheman för alla 5 steg — Step 1 klart; steg 2-5 återstår
- [x] Skapa `app/(app)/onboarding/page.tsx` med Step 1 (namn + datum)
- [x] Använd React Hook Form + Zod-resolver
- [x] API `POST /api/weddings`
- [x] Skapa Wedding-rad + OWNER WeddingMember
- [x] Redirect till workspace-placeholder efter steg 1

### Inbjudningsflöde

- [x] Skapa `app/(app)/app/[weddingId]/installningar/medarbetare/page.tsx`
- [x] Lista befintliga medlemmar
- [~] Skapa invite-modal med email, namn, roll-val — inline-form finns; modal återstår med shadcn/ui
- [x] API `POST /api/weddings/[id]/invitations`
- [x] Skicka email via Resend med invitation-länk
- [x] Skapa `app/invitations/[token]/page.tsx` (publik)
- [x] Visa wedding-info och roll i acceptance-vy
- [x] API `POST /api/invitations/[token]/accept`
- [x] Skapa WeddingMember, ta bort Invitation
- [x] Hantera utgången/redan-accepterad token

### Deployment

- [ ] Skapa Vercel-projekt och koppla repot
- [ ] Konfigurera env-variabler i Vercel
- [ ] Konfigurera pnpm som package manager
- [ ] Verifiera deploy fungerar mot produktions-DB
- [ ] Konfigurera custom domain (kan vänta till launch om så önskas)

### CI

- [x] Skapa `.github/workflows/ci.yml`
- [x] Steg: install, lint, typecheck, test, build
- [ ] Branch protection på main: kräv CI grön

### Tester för Phase 1

- [~] Unit-test för `requireWeddingAccess` — permission-matris testad; direkt helper-test återstår när mock-/testmiljö validerats
- [ ] Integration-test för signin-flow
- [ ] Integration-test för invitation accept-flow

---

## Phase 2: Core functionality

### AI-orchestreringsbas

- [ ] `pnpm add @anthropic-ai/sdk zod zod-to-json-schema`
- [ ] Lägg till `ANTHROPIC_API_KEY` i `.env`
- [ ] Skapa `lib/ai/client.ts` med Anthropic SDK-wrapper
- [ ] Skapa `lib/ai/logging.ts` för AIGeneration-loggning
- [ ] Skapa `lib/ai/types.ts`
- [ ] Skapa `lib/ai/prompts/loader.ts` (läser .md-filer)
- [ ] Skapa `lib/ai/context-builders/wedding-context.ts`
- [ ] Implementera cost calculation från tokens

### PLAN_LIMITS

- [ ] Skapa `lib/billing/limits.ts` med PLAN_LIMITS-konstant
- [ ] Skapa `lib/billing/can.ts` med `canGenerate()`, `canExport()`, `canAddGuest()`
- [ ] Lägg till limit check före varje AI-anrop
- [ ] Skapa "Limit nådd"-modal-komponent

### BudgetAllocator

- [ ] Skapa `lib/ai/schemas/budget.ts`
- [ ] Skapa `lib/ai/prompts/budget-allocator.md` (engelsk system prompt, sv output)
- [ ] Skapa `lib/ai/orchestrators/budget-allocator.ts`
- [ ] Implementera `validateBudgetSums()` med 2% tolerans
- [ ] Auto-retry vid validation failure max 2x
- [ ] Unit-test med mock-data
- [ ] Integration-test mot Anthropic

### Budget-UI

- [ ] Skapa `app/(app)/app/[weddingId]/budget/page.tsx`
- [ ] Empty state med "Generera budget"-knapp
- [ ] API `POST /api/weddings/[id]/budget/generate`
- [ ] Visa förslag som kort per kategori
- [ ] Streaming-output i UI under generering
- [ ] "Spara"-knapp persisterar BudgetCategory + BudgetItem
- [ ] Inline-redigering av belopp per item
- [ ] "Regenerera kategori"-flöde
- [ ] Lägg till manuell item
- [ ] Radera item
- [ ] Visa över/under budget-indikator

### Onboarding steg 2-5

- [ ] Steg 2: gäster + lokal + stad-fält
- [ ] Steg 3: budget-input + prioriterings-checkboxar
- [ ] Steg 4: stil-taggar + språk
- [ ] Steg 5: parallell AI-generering med progress
- [ ] API `PATCH /api/weddings/[id]/onboarding-step`
- [ ] Sätt `onboardingCompletedAt` efter steg 5
- [ ] Skicka till `/app/[id]/oversikt` efter steg 5

### ChecklistGenerator + UI

- [ ] `lib/ai/schemas/checklist.ts`
- [ ] `lib/ai/prompts/checklist-generator.md`
- [ ] `lib/ai/orchestrators/checklist-generator.ts`
- [ ] `app/(app)/app/[weddingId]/checklista/page.tsx`
- [ ] Gruppera tasks per veckor-före
- [ ] Markera klar / återställ
- [ ] Tilldela till WeddingMember
- [ ] Manuellt tillägg av task

### TimelineSeed + UI

- [ ] `lib/ai/schemas/timeline.ts`
- [ ] `lib/ai/prompts/timeline-seed.md`
- [ ] `lib/ai/orchestrators/timeline-seed.ts`
- [ ] `app/(app)/app/[weddingId]/korschema/page.tsx`
- [ ] Visa events kronologiskt
- [ ] Redigera label, tid, audience, location
- [ ] Lägg till manuella events

### Gästhantering — manuell

- [ ] `app/(app)/app/[weddingId]/gaster/page.tsx`
- [ ] Lista households med expandbar guest-lista
- [ ] Skapa household-modal
- [ ] Skapa guest inom household
- [ ] Redigera household och guest
- [ ] Soft delete med bekräftelse

### Gästimport CSV/XLSX

- [ ] `pnpm add papaparse xlsx`
- [ ] UI för filuppladdning
- [ ] Parse CSV/XLSX
- [ ] Visa förhandsvisning av parserad data
- [ ] Kolumnmappning-UI
- [ ] Duplicate detection
- [ ] API `POST /api/weddings/[id]/guests/import`
- [ ] Bulk-insert med transaction
- [ ] Hantera trasiga filer med tydligt fel

### Guest Relations

- [ ] UI för att tagga relationer mellan gäster
- [ ] Automatisk COUPLE-relation för par i samma household
- [ ] Normalisera (lägsta ID först) vid lagring
- [ ] API `POST /api/weddings/[id]/guest-relations`
- [ ] API `DELETE /api/weddings/[id]/guest-relations/[id]`

### Bordsplacering

- [ ] `app/(app)/app/[weddingId]/bordsplacering/page.tsx`
- [ ] Skapa bord (label, capacity, shape)
- [ ] Visa bord visuellt (round/long/u-shape)
- [ ] Lista gäster utan sittplats
- [ ] Drag-and-drop gäst till bord
- [ ] `lib/seating/algorithm.ts` med simulated annealing
- [ ] Kostnadsfunktion: relations, capacity, family proximity
- [ ] API `POST /api/weddings/[id]/seating/suggest`
- [ ] Detect och visa relation-konflikter
- [ ] Tester med 50-gäster-scenario

### Vendors

- [ ] `app/(app)/app/[weddingId]/leverantorer/page.tsx`
- [ ] CRUD-flöden
- [ ] Koppla vendor till BudgetItem (utbyggnad av budget-UI)
- [ ] Status-filtrering

### Tester för Phase 2

- [ ] Unit-tester för alla orchestrators
- [ ] Integration-test för onboarding end-to-end
- [ ] Integration-test för CSV-import
- [ ] Test för seating-algoritm med olika scenarios

---

## Phase 3: UI/UX

### Document-orchestrators

- [ ] `lib/ai/schemas/document.ts` (delat schema)
- [ ] `lib/ai/orchestrators/invitation-writer.ts`
- [ ] `lib/ai/orchestrators/ceremony-program-writer.ts`
- [ ] `lib/ai/orchestrators/welcome-letter-writer.ts`
- [ ] Prompts för var och en (svenska output)

### PDF-rendering

- [ ] `pnpm add @react-pdf/renderer`
- [ ] `lib/pdf/templates/invitation.tsx`
- [ ] `lib/pdf/templates/ceremony-program.tsx`
- [ ] `lib/pdf/templates/welcome-letter.tsx`
- [ ] `lib/pdf/render.ts` med signed URL upload
- [ ] Säkerställ svenska tecken (åäö) renderas korrekt
- [ ] Lägg till svenska fonts i bundlen

### Dokumentstudio-UI

- [ ] `app/(app)/app/[weddingId]/dokument/page.tsx` — lista
- [ ] Skapa nytt dokument-flöde med typ-val
- [ ] `app/(app)/app/[weddingId]/dokument/[docId]/page.tsx`
- [ ] Inline-redigering av strukturerade fält
- [ ] "Generera utkast" och "Regenerera med ändring"
- [ ] "Förhandsvisa PDF" och "Ladda ner"
- [ ] DocumentVersion-historik
- [ ] Lås PDF-export bakom plan-gate

### Stripe-integration

- [ ] Skapa Stripe-konto, aktivera test mode
- [ ] Skapa Product: Wedding Pass (one-time, 1 290 SEK)
- [ ] Skapa Product: Premium (recurring, 199 SEK/mån)
- [ ] Spara `STRIPE_PRICE_PASS` och `STRIPE_PRICE_PREMIUM` i .env
- [ ] `pnpm add stripe`
- [ ] `lib/billing/stripe.ts`
- [ ] API `POST /api/billing/checkout`
- [ ] API `POST /api/billing/portal`
- [ ] Webhook `POST /api/billing/webhook` med signaturverifikation
- [ ] Hantera `checkout.session.completed`
- [ ] Hantera `customer.subscription.deleted`
- [ ] Hantera `invoice.payment_failed`
- [ ] Konfigurera Stripe Tax för svensk moms

### Billing-sida

- [ ] `app/(app)/app/[weddingId]/billing/page.tsx`
- [ ] Visa nuvarande plan
- [ ] Visa plan-alternativ
- [ ] "Uppgradera"-knapp till Stripe Checkout
- [ ] "Hantera prenumeration" till Stripe Portal
- [ ] Visa fakturahistorik

### Polera onboarding

- [ ] Progress-bar med animation
- [ ] Streaming AI-output i steg 5
- [ ] "Spara och fortsätt senare"-knapp
- [ ] Email-påminnelse efter 3 dagar (cron-task för fas 4)

### Standardisering

- [ ] Skapa `components/empty-state.tsx`
- [ ] Skapa `components/ai-loading.tsx` med streaming-text
- [ ] Tillämpa över alla sidor
- [ ] Skapa `components/error-state.tsx`

### Felhantering

- [ ] `pnpm add sonner`
- [ ] Global Error Boundary
- [ ] API error handler som mappar till svenska meddelanden
- [ ] Toast-notifications för success/error

### Mobilresponsiv granskning

- [ ] Testa alla sidor i Chrome DevTools 375px
- [ ] Testa på riktig iPhone
- [ ] Testa på riktig Android
- [ ] Fixa upptäckta layout-buggar
- [ ] Verifiera touch targets ≥ 44px

### Tillgänglighet

- [ ] Kör axe DevTools på alla sidor
- [ ] Fixa critical och serious issues
- [ ] Verifiera tab-navigation
- [ ] Test med skärmläsare på huvudflöden
- [ ] Lighthouse Accessibility ≥ 95

### Tester för Phase 3

- [ ] E2E-test för dokumentstudio
- [ ] E2E-test för Stripe-checkout (test mode)
- [ ] Visual regression tests för designsystem

---

## Phase 4: Automation/integrations

### Publik landing page

- [ ] `app/(public)/page.tsx` med hero, features, social proof, CTA
- [ ] Meta tags, OpenGraph, Twitter Card
- [ ] Structured data (Organization, WebApplication)
- [ ] Lighthouse Performance ≥ 90

### Gratisverktyg

- [ ] `app/(public)/verktyg/brollopsbudget/page.tsx`
- [ ] API `POST /api/public/budget-calculator`
- [ ] Email capture för "Spara denna budget"
- [ ] `app/(public)/verktyg/vigselprogram-generator/page.tsx`
- [ ] API `POST /api/public/ceremony-program-generator`
- [ ] `app/(public)/verktyg/bordsplacering/page.tsx`
- [ ] API `POST /api/public/seating-lite`

### Guider och mallar

- [ ] `app/(public)/guider/[slug]/page.tsx` med MDX
- [ ] Guide: planera bröllopet steg för steg
- [ ] Guide: vad kostar ett bröllop i Sverige
- [ ] Guide: bordsplacering regler och tips
- [ ] Guide: skriva bröllopsinbjudan
- [ ] Guide: körschema bröllopsdagen
- [ ] `app/(public)/mallar/[type]/page.tsx`
- [ ] Mall: bröllopsinbjudan-text
- [ ] Mall: save the date-text
- [ ] Mall: vigselprogram

### SEO-infrastruktur

- [ ] `app/sitemap.ts` dynamisk
- [ ] `app/robots.ts`
- [ ] Submit till Google Search Console
- [ ] Verifiera indexering inom 2 veckor

### Lead capture

- [ ] Lägg till Lead-modell i Prisma schema (om inte redan)
- [ ] Migrera
- [ ] API `POST /api/public/lead-capture`
- [ ] UTM-tracking
- [ ] Skicka welcome-email via Resend

### Email-sekvenser

- [ ] `pnpm add react-email`
- [ ] Welcome-email-template
- [ ] Onboarding-incomplete-template
- [ ] Upgrade-reminder-template
- [ ] RSVP-deadline-reminder-template (för senare när hemsidor finns)

### Cron-jobb

- [ ] Konfigurera Vercel Cron i `vercel.json`
- [ ] Cleanup expired Invitations (daglig)
- [ ] Hard-delete soft-deleted >30 dagar (daglig)
- [ ] AIGeneration anonymisering >12 månader (veckovis)
- [ ] Trigga onboarding-reminders (daglig)

### Admin-panel

- [ ] `app/(admin)/admin/page.tsx` med metrics-översikt
- [ ] `app/(admin)/admin/weddings/page.tsx`
- [ ] `app/(admin)/admin/users/page.tsx`
- [ ] `app/(admin)/admin/ai-generations/page.tsx` med filter per feature
- [ ] Auth-gating med `isStaff`-check

### Mörkt tema

- [ ] `pnpm add next-themes`
- [ ] Konfigurera Tailwind dark mode
- [ ] Definiera dark-token-uppsättning
- [ ] Tema-switcher i UI
- [ ] Visuell QA i båda teman

---

## Phase 5: Testing/polish

### E2E-tester

- [ ] `pnpm add -D @playwright/test`
- [ ] `npx playwright install`
- [ ] Playwright config för CI och lokalt
- [ ] Test: Flow 1 — skapa projekt
- [ ] Test: Flow 2 — bjuda in toastmaster
- [ ] Test: Flow 3 — AI-genererad budget
- [ ] Test: Flow 4 — gästimport
- [ ] Test: Flow 5 — dokumentexport
- [ ] Test: Flow 6 — Stripe-betalning (test mode)

### Säkerhetsrevision

- [ ] Granska alla `/api/`-endpoints för `requireWeddingAccess`-anrop
- [ ] Skapa lint-regel som varnar för missade kontroller
- [ ] Verifiera Stripe webhook-signatur i alla scenarier
- [ ] Granska XSS-risk i AI-output som visas
- [ ] Granska för SQL injection (även om Prisma skyddar)
- [ ] Dokumentera audit-resultat i `SECURITY_AUDIT.md`

### Last-test

- [ ] Skapa k6-scripts för load testing
- [ ] Test scenario: 100 samtidiga signups
- [ ] Test scenario: 100 samtidiga AI-generations
- [ ] Test scenario: dashboard-load
- [ ] Optimera identifierade bottlenecks
- [ ] p95 < 2s under last

### Rate limiting

- [ ] `pnpm add @upstash/ratelimit @upstash/redis`
- [ ] Eller alternativ rate limit-implementation
- [ ] Per-användare på AI-endpoints
- [ ] Per-IP på publika gratisverktyg
- [ ] Tydliga 429-responses

### GDPR

- [ ] `app/(app)/app/[weddingId]/installningar/data/page.tsx`
- [ ] API `POST /api/user/data-export` → JSON download
- [ ] API `POST /api/user/data-delete` → hård radering
- [ ] Förhindra delete om enda OWNER
- [ ] Cookie banner enligt EU-krav
- [ ] Test: data export ger fullständig data
- [ ] Test: data delete fungerar cascade

### Sentry

- [ ] `pnpm add @sentry/nextjs`
- [ ] Konfigurera för produktion
- [ ] Custom error tags: weddingId, feature, planTier
- [ ] Source maps uppladdade i CI
- [ ] Test: trigga fel, verifiera i Sentry

### Privacy och Terms

- [ ] Skriv eller köp template för privacy policy
- [ ] Skriv eller köp template för terms of service
- [ ] Publicera på `/integritet`
- [ ] Publicera på `/villkor`
- [ ] (Helst) granskad av jurist

### Backup

- [ ] Konfigurera daglig backup i Supabase/Neon
- [ ] Test: restore till test-DB
- [ ] Dokumentera disaster recovery i `RUNBOOK.md`

---

## Phase 6: Launch

### Produktionsmiljö

- [ ] Custom domain DNS satt
- [ ] SSL aktiverat och verifierat
- [ ] Stripe live mode aktiverad
- [ ] Resend domain verifierad i live mode
- [ ] Anthropic API key i prod
- [ ] Sentry i prod mode
- [ ] Backup-rutin verifierad
- [ ] Alla env-vars verifierade i Vercel

### Launch-checklista

- [ ] Genomför alla 6 user flows i produktion
- [ ] Verifiera analytics fångar events
- [ ] Verifiera Stripe Tax fungerar med riktigt köp
- [ ] Verifiera privacy policy-länk i footer
- [ ] Verifiera cookie banner
- [ ] Final lighthouse-audit
- [ ] Final accessibility-audit

### Beta-launch

- [ ] Identifiera 10 första par (vänner, prospekter)
- [ ] Personlig onboarding för var och en
- [ ] Strukturerad feedback-mall
- [ ] Snabb iteration på kritiska buggar

### Publik launch

- [ ] Press-meddelande (om relevant)
- [ ] Sociala kanaler aktiverade
- [ ] SEO-content publicerad
- [ ] Annonser körs (om budget)
- [ ] Support-mail aktiv

### Första veckan post-launch

- [ ] Daily Sentry-check
- [ ] Daily conversion funnel-check
- [ ] Daily AI-cost-check
- [ ] Daily support-inbox-check
- [ ] Veckosammanfattning i `WEEKLY.md`
