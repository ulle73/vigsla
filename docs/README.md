# bröllopsplattform

AI-driven bröllopsplattform för svenska par. Webb-app där paret planerar hela sitt bröllop genom strukturerad input och naturligt språk. Genererar budget, checklista, gästlista, bordsplacering, körschema och dokument från samma projektminne.

## Vad appen gör

Paret skapar ett bröllopsprojekt och fyller i grunddata: datum, plats, budget, gästantal, stil. AI:n genererar omedelbart förslag på budget, checklista och tidslinje. Paret laddar upp gästlista, AI:n hanterar relationer och föreslår bordsplacering. Paret promptar fram dokument (inbjudan, vigselprogram, välkomstbrev) som exporteras till PDF. Toastmaster, planner eller familj kan bjudas in med rollbaserad behörighet.

Centrala produktvärdet är **stateful projektminne**. Plattformen kommer ihåg parets val, relationer och beslut över tid, och uppdaterar beroende artefakter när data ändras.

## Hur projektet är tänkt att fungera

Fyra ytor i samma kodbas:

| Yta                                 | URL-pattern                                 | Auth                           |
| ----------------------------------- | ------------------------------------------- | ------------------------------ |
| Publik hemsida (SEO, gratisverktyg) | `/`, `/verktyg/*`, `/guider/*`, `/mallar/*` | Ingen                          |
| Parets workspace                    | `/app/[weddingId]/*`                        | Krävs + WeddingMember-kontroll |
| Intern admin                        | `/admin/*`                                  | Krävs + User.isStaff           |
| Publika bröllopshemsidor (fas 2)    | `/v/[slug]`, `/v/[slug]/osa`                | Token-baserad för OSA          |

Datamodellens enhet är `Wedding`, inte `User`. Användare kopplas till bröllop via `WeddingMember` med en roll (OWNER, COLLABORATOR, TOASTMASTER, VIEWER). Behörighet kontrolleras på datalagernivå via `requireWeddingAccess()`.

AI används som _funktion_ i en stateful databas, inte som en chatbot. Varje AI-anrop är en feature-specifik orchestrator med eget Zod-schema, egen prompt, egen validering. Output sparas som förslag som paret kan acceptera, redigera eller regenerera.

## Grundläggande setup

Förutsätter Node 20+, en Postgres-databas i EU-region, ett Anthropic API-nyckel, ett Resend-konto för transactional email, och ett Stripe-konto.

```bash
# 1. Initiera projektet
npx create-next-app@latest brollopsplattform --typescript --tailwind --app
cd brollopsplattform

# 2. Installera kärnberoenden
npm install prisma @prisma/client
npm install next-auth@beta @auth/prisma-adapter
npm install @anthropic-ai/sdk zod zod-to-json-schema
npm install stripe resend
npm install react-hook-form @hookform/resolvers
npm install -D @types/node

# 3. Sätt upp env
cp .env.example .env
# Fyll i DATABASE_URL, AUTH_SECRET, ANTHROPIC_API_KEY,
# RESEND_API_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET

# 4. Kör migrations
npx prisma migrate dev --name init
npx prisma generate

# 5. Starta dev-server
npm run dev
```

## Viktiga filer i repot

| Fil                      | Syfte                                           |
| ------------------------ | ----------------------------------------------- |
| `GOALS.md`               | Projektets nordstjärna. Läs först.              |
| `PRD.md`                 | Komplett produktkrav, faser, acceptanskriterier |
| `STACK.md`               | Tekniska val och deras motivering               |
| `DATA_MODEL.md`          | Databasens entiteter och relationer             |
| `IMPLEMENTATION_PLAN.md` | Steg-för-steg byggplan                          |
| `TASKS.md`               | Konkret task-lista per fas (uppdateras löpande) |
| `AI_RULES.md`            | Regler för AI-agenter som arbetar i repot       |
| `prisma/schema.prisma`   | Databasschema                                   |

## Hur en utvecklare eller AI-agent ska börja

**Steg 1: Läs.** I följande ordning, utan att hoppa över:

1. `GOALS.md` (5 min) — förstå varför vi bygger detta
2. `PRD.md` (20 min) — förstå vad MVP är och inte är
3. `STACK.md` (10 min) — förstå tekniska val
4. `AI_RULES.md` (5 min) — förstå arbetsmetodiken

**Steg 2: Förstå nuläget.** Öppna `TASKS.md`. Hitta första ocheckade taskuppgift som inte är blockerad. Om du är osäker på vad du ska börja med, fråga.

**Steg 3: Arbeta i små steg.** En task per commit. Uppdatera `TASKS.md` direkt efter att en task är klar. Bygg inte saker som inte står i `TASKS.md` utan att först föra in dem dit.

**Steg 4: Validera.** Efter varje task: kontrollera mot acceptanskriterierna i `IMPLEMENTATION_PLAN.md` för det aktuella steget. Om något inte stämmer, dokumentera avvikelsen.

## Vad detta projekt INTE är

- Inte en leverantörsmarknadsplats
- Inte en konkurrent till Canva på generell design
- Inte en chatbot
- Inte global från dag ett (Sverige först)
- Inte abonnemangsdriven (engångsbetalning primärt)

## Status

Pre-utveckling. Dokumentationsfas. Ingen kod är skriven ännu. Phase 1 påbörjas när alla dokument är granskade och godkända.
