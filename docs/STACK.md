# STACK.md

## Frontend

**Val: Next.js 15 med App Router och TypeScript**

Varför: Samma kodbas kan serva fyra ytor (publik hemsida, parets workspace, intern admin, publika bröllopshemsidor) med olika auth- och rendering-strategier. SSG/ISR för SEO-sidorna, RSC + Server Actions för app-delen. TypeScript är icke-förhandlingsbart för en produkt med komplex datamodell — runtime-fel kostar för mycket när vi bara har en utvecklare.

**Styling: Tailwind CSS + shadcn/ui**

Varför: Tailwind ger snabb utveckling utan namnkollisioner. shadcn/ui är inte ett bibliotek utan en samling kopierade komponenter — vi äger koden, kan anpassa fritt, inga prenumerationer på UI-kit. Inget Material UI, Chakra eller MUI — alla är för opinionated för bröllopsestetik.

**Icons: Lucide React**

Varför: Konsistent, tree-shakeable, gratis, brett utbud. Inget Font Awesome eller Heroicons utöver Lucide.

**Formulär: React Hook Form + Zod**

Varför: React Hook Form har bästa DX för komplexa formulär (onboarding, gästimport, dokumentstudio). Zod-schemat används både för formulärvalidering och för AI-output-validering — samma sanning på båda ställen.

**State management: Server-state via React Query, klient-state via React state/context**

Varför: Vi har inte tillräckligt mycket klient-state för att motivera Zustand eller Redux. React Query (TanStack Query) hanterar all server-state med caching, optimistic updates och invalidation.

## Backend

**Val: Next.js App Router route handlers + Server Actions**

Varför: Vi behöver inte en separat backend-tjänst för MVP. Att hålla allt i Next.js minimerar deployment-komplexitet och latens. Server Actions för mutations från forms, route handlers för API-calls från klient eller externa system (webhooks).

**Runtime: Node 20+ på Vercel eller Fly.io**

Varför: Edge runtime är restriktivt (ingen Prisma direkt, begränsade Node-APIs). Node runtime ger oss flexibilitet utan att betala mätbar latens för svenska användare när hosting är i EU.

**Background jobs: Inline för MVP, Inngest eller Trigger.dev från fas 4**

Varför: I MVP är AI-anrop synkrona från användarens perspektiv (förslag som visas i UI). Vi behöver inte jobs-infrastruktur förrän vi har email-sequences och cron-jobb i fas 4.

## Databas

**Val: PostgreSQL 16+ via Supabase eller Neon, region EU (Stockholm eller Frankfurt)**

Varför: Vår datamodell är starkt relationell — gäster, hushåll, bord, budget, leverantörer hänger ihop via foreign keys. PostgreSQL är industristandard, har starkt JSON-stöd för flexibla fält (`styleTags`, `permissions`, `metadata`), och är väl integrerat med Prisma.

Supabase ger oss DB + auth + storage + realtime i ett paket. Neon ger bättre cold-start och branch-databaser för testing. Default: Supabase om vi vill ha minst tjänster, Neon om vi vill ha bästa DB-DX.

**ORM: Prisma**

Varför: Typsäkert, genererar TypeScript-typer från schema, har solid migration-verktyg. Alternativet Drizzle är snabbare runtime men har omogen DX för komplexa relationer. Vi kan byta till Drizzle senare om vi behöver — schemat blir det dyraste, inte ORM-valet.

**Object storage: Supabase Storage eller Cloudflare R2**

Varför: Signed URLs för säker uppladdning. EU-hosting krävs för GDPR. R2 är billigare vid skala, Supabase Storage är enklare om DB redan ligger där. Default: Supabase Storage i MVP.

## Auth

**Val: Auth.js v5 (NextAuth) med Resend som email-provider**

Varför: Magic links är optimal UX för konsumentprodukt — inga lösenord att glömma. Auth.js är open source, gratis, integrerad med Prisma adapter. Resend är samma leverantör vi använder för transactional email, så vi har en email-pipeline.

Clerk är ett alternativ som sparar tid men kostar pengar och har vendor lock-in. Vi väljer Auth.js för full kontroll.

**Sessions: Database sessions, inte JWT**

Varför: Vi behöver kunna återkalla sessioner (logout-everywhere), och vi behöver `User.isStaff` och membership-info färskt vid varje request. JWT skulle kräva komplex token refresh-logik. Database sessions är enklare och tillräckligt snabba för vår skala.

## Hosting

**Val: Vercel för app, Supabase/Neon för DB, Cloudflare för DNS**

Varför: Vercel är optimerat för Next.js (zero config), EU-regioner finns, generös gratisnivå. Kan migreras till Fly.io eller AWS senare om kostnader skenar.

Cloudflare för DNS och CDN ger oss flexibilitet att flytta hosting utan DNS-byte.

**Backup-hosting plan om Vercel inte fungerar: Fly.io med EU-region**

## Betalning

**Val: Stripe**

Varför: Standard för SaaS. Stöder både one-time (Wedding Pass) och subscriptions (Premium). Bra dokumentation, bra DX. Stripe Tax kan hantera svensk moms från dag ett.

Klarna är populärt i Sverige men för konsumentprodukt med engångsbetalning är Stripe Checkout enklare. Vi kan lägga till Klarna som payment method i Stripe Checkout senare.

**Webhooks: Stripe → `/api/billing/webhook` med signature-verifikation**

## Cron/jobs

**Val: Vercel Cron för MVP, Inngest från fas 4**

Varför: Vercel Cron är gratis och tillräckligt för MVP-cron-jobb (cleanup, daily checks). Inngest blir nödvändigt först när vi har komplexa email-sekvenser eller långa AI-pipelines i fas 4.

## API:er och integrationer

**LLM: Anthropic Claude via direktanrop till `@anthropic-ai/sdk`**

Varför: Bästa kvalitet för structured outputs och svensk text. Tool use-funktionalitet är central för vår AI-orchestreringsmodell. Vi använder `claude-sonnet-4-5` som default-modell, kan downgrade till mindre modeller för specifika orchestrators där det inte påverkar kvalitet.

Ingen LangChain. Vi orchestrerar själva i en tunt eget lager — det ger oss kontroll över prompts, fallbacks och kostnader.

**Email transactional: Resend**

Varför: Bra DX, modern API, EU-region tillgänglig, samma som vår auth-provider. Alternativ: Postmark, SendGrid. Resend vinner på enkelhet.

**Schemavalidering: Zod**

Varför: Industristandard. Vi använder Zod för: API-request-validering, AI-output-validering, formulärvalidering. Samma definition från frontend till AI-anrop.

**JSON Schema-konvertering: `zod-to-json-schema`**

Varför: Vi konverterar Zod-scheman till JSON Schema för att skicka som tool input_schema till Anthropic. En enda källa till sanning.

**PDF-rendering: React-PDF (`@react-pdf/renderer`)**

Varför: Pure JavaScript, ingen browser-dependency, kan köras serverless. Komponenter skrivs som JSX som mappar till PDF-primitiver. Räcker för MVP:s dokumenttyper.

Vi byter till Puppeteer/Playwright om designkraven växer (komplexa layouts, fonts, custom CSS).

**DOCX-export: `docx` npm-paketet**

Varför: Genererar DOCX programmatiskt, ingen template engine. Räcker för enkla användarexporter där paret vill redigera vidare i Word.

**CSV/XLSX-parsing: `papaparse` för CSV, `xlsx` (SheetJS) för Excel**

Varför: Industristandard, hanterar edge cases (encoding, malformed data, large files).

**Observability: Sentry (fas 5)**

Varför: Error tracking i produktion. Vercel Analytics räcker för MVP men Sentry behövs för debugging av riktiga buggar i fas 5.

**Bordsplaceringsalgoritm: Custom simulated annealing i TypeScript**

Varför: Specifika constraints (relations weights, table shapes, family proximity) är svåra att uttrycka i färdiga libs som kiwi.js eller cassowary. Custom implementation ger oss kontroll och prestanda för 100-200 gäster.

Vi byter till OR-tools wrapper om vi behöver hantera 500+ gäster eller komplexare constraints (premium).

## Verktyg och utvecklingsmiljö

| Verktyg                | Syfte                                             |
| ---------------------- | ------------------------------------------------- |
| pnpm                   | Package manager (snabbare än npm, deterministisk) |
| ESLint                 | Linting (Next.js config + lokala regler)          |
| Prettier               | Code formatting                                   |
| TypeScript strict mode | Typ-säkerhet                                      |
| Vitest                 | Unit-tester                                       |
| Playwright             | E2E-tester (fas 5)                                |
| Husky + lint-staged    | Pre-commit hooks                                  |
| GitHub Actions         | CI/CD                                             |

## Varför inte X?

**Varför inte Supabase Auth istället för Auth.js?**
Supabase Auth är solid men låser oss in i Supabase. Auth.js är leverantörsneutral — vi kan byta DB-hosting utan att byta auth-strategi.

**Varför inte tRPC?**
tRPC är fantastiskt för typsäker fullstack men ger oss inget extra över Server Actions + route handlers i Next.js 15. tRPC blir relevant om vi senare bygger en native app som behöver dela typer med backend.

**Varför inte React Native?**
PWA räcker för MVP. Native blir relevant när vi har 1000+ betalande och tydlig data på vad användare behöver mobilt. Affärsplanen pekar inte på native som tidig prioritet.

**Varför inte serverless DB som PlanetScale?**
PlanetScale är MySQL utan foreign keys, vilket är ett dealbreaker för vår relationella modell. PostgreSQL med Supabase/Neon ger samma serverless-fördelar utan begränsningar.

**Varför inte microservices?**
Vi är ett team på 1–3 personer. Microservices är overhead vi inte behöver. Modulär monolit räcker långt — vi kan extrahera tjänster när vi har 10x trafiken.

**Varför inte GraphQL?**
REST-style route handlers är tillräckligt för vår skala. GraphQL skulle vara overkill och addera komplexitet utan tydlig vinst för ett team i vår storlek.
