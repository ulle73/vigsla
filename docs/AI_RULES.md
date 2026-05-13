# AI_RULES.md

Regler för AI-agenter (Claude, GPT, Copilot, Cursor, eller andra) som arbetar i detta repo. Dessa regler är icke-förhandlingsbara. Att bryta mot dem skadar projektet och dess kunder.

## Kärnprinciper

### 1. Läs först, kod sedan

Innan du gör någon kodändring i ett nytt repo eller efter en längre paus, läs i denna ordning:

1. `GOALS.md` — vad bygger vi och varför
2. `PRD.md` — vad är MVP och vad är det inte
3. `STACK.md` — vilka tekniska val har gjorts
4. `AI_RULES.md` — denna fil

Detta är inte valfritt. En agent som inte läst dessa fattar fel beslut.

För specifika uppgifter, läs också:

- `DATA_MODEL.md` om uppgiften rör databasen
- `IMPLEMENTATION_PLAN.md` om uppgiften är ett implementationssteg
- `TASKS.md` för att se nuvarande progress

### 2. Bygg inte utanför scope

MVP-scope definieras i `PRD.md`. Om du frestas att lägga till en feature, fråga dig själv:

- Står den i `PRD.md` sektion "Funktioner som ingår i MVP"? → tillåten
- Står den i "Funktioner som INTE ingår i MVP"? → förbjuden
- Står den ingenstans? → fråga innan du gör

Vanliga frestelser att motstå:

- "Det skulle vara enkelt att lägga till X" → enkelhet är inte ett skäl
- "Andra liknande appar har Y" → vi är inte andra appar
- "Användaren kommer säkert vilja ha Z" → vi vet inte det förrän vi testat

### 3. Refaktorera inte i onödan

Du arbetar i ett kompakt team där varje refaktor är en kostnad. Refaktor är endast tillåten när:

- Det är explicit i en task i `TASKS.md`
- Det är nödvändigt för att slutföra den nuvarande tasken
- Du har dokumenterat varför i commit-meddelandet

Förbjuden refaktor:

- "Detta hade varit snyggare som..."
- "Best practice är att..."
- "Jag bytte X till Y för det är modernare"

Om du ser kod som är dålig men fungerar: notera den, fixa inte. Om det är allvarligt: lägg till en task i `TASKS.md` under en framtida fas.

### 4. Små commits, små ändringar

Varje commit ska:

- Slutföra en enskild task från `TASKS.md` (eller en tydlig del av den)
- Vara små nog att en människa kan granska på <10 minuter
- Ha tydligt meddelande: `[Phase X][Task: kort beskrivning]`
- Inte blanda refaktor och feature i samma commit
- Inte vara större än 500 ändrade rader (split commit om så)

Om en task kräver mer än 500 ändrade rader, dela upp den i flera commits med tydliga beroenden.

### 5. Uppdatera TASKS.md direkt

När du slutför en task: markera den `[x]` i `TASKS.md` i samma commit som du slutför den. Inte i en separat commit. Inte "senare". Direkt.

Om du upptäcker att en task var fel eller blir uppdelad: uppdatera `TASKS.md` med justeringen.

Om du upptäcker att en task saknas: lägg till den i rätt fas. Markera den som inte påbörjad.

## Tekniska regler

### 6. requireWeddingAccess är obligatoriskt

Varje API route handler som läser eller skriver bröllopsdata MÅSTE kalla `requireWeddingAccess()` som första rad. Inget undantag. Aldrig.

Glömt kontroll är det vanligaste säkerhetshålet i SaaS. Detta är icke-förhandlingsbart.

Om du skapar en ny route, granska att den följer mönstret. Om du redigerar en route, verifiera att kontrollen finns kvar.

### 7. Pengar är heltal i öre

Aldrig float. Aldrig `Number(input.amount)`. Aldrig multiplicera pris med decimal-procent.

Alla penningfält i databasen är `Int` med suffix `Cents`. Konvertering till SEK sker enbart i UI-rendering.

Om du ser float-pengar i kod: stoppa och fixa innan något annat.

### 8. Structured outputs för all AI

Aldrig anropa LLM med "ge mig text" och parsa svaret. Använd alltid:

- Zod-schema som källa till sanning
- `zod-to-json-schema` för att skicka schema till modellen
- Anthropic tool use med `tool_choice` för att tvinga structured output
- Zod-validering efter parsing
- Affärsregel-validering (t.ex. summa-konsistens) efter Zod

Om du ser fri-text-parsing från LLM: stoppa och refaktorera till tool use.

### 9. AI-output sparas inte direkt

AI-genererad data är ett _förslag_. Det visas för användaren, hen accepterar eller redigerar, då sparas det.

Aldrig persist:

- BudgetCategory direkt från BudgetAllocator output utan användarbekräftelse
- Document direkt från AI utan användarbekräftelse
- Task direkt från ChecklistGenerator utan användarbekräftelse

Loggning till AIGeneration är undantaget — det persistas alltid eftersom det är logg, inte affärsdata.

### 10. AIGeneration loggas alltid

Varje AI-anrop loggas i AIGeneration-tabellen oavsett utfall. Success eller fail. Med korrekt token-count, kostnad, och feature-namn.

Om du skriver en ny orchestrator: säkerställ att den använder `lib/ai/client.ts`-wrappern som hanterar loggning automatiskt.

### 11. Soft delete för user-facing data

För Wedding, Guest, Household, Document, Task, Vendor, Upload, User: använd `deletedAt` istället för hård radering.

Hård radering sker via cron-jobb efter 30 dagar, eller explicit på användarens begäran (GDPR delete).

Query-helpers ska filtrera `deletedAt IS NULL` som default. Använd `includeDeleted: true` för admin-vyer.

### 12. GDPR-känsliga fält behandlas varsamt

Fält markerade i `DATA_MODEL.md` som GDPR-känsliga (`Guest.dietaryNotes`, `Guest.accessibilityNotes`, etc):

- Inkludera aldrig i loggar eller error-meddelanden
- Inkludera aldrig i AIGeneration.input (sanitera kontext först)
- Inkludera aldrig i analytics-events
- Logga aldrig på server med console.log

## Process och kommunikation

### 13. Fråga vid osäkerhet

Det är dyrare att bygga fel sak än att fråga. Om du är osäker:

- På scope: läs `PRD.md` igen, fråga sedan
- På arkitektur: läs `STACK.md`, fråga sedan
- På design: hänvisa till befintliga komponenter, fråga om det inte finns
- På datamodell: läs `DATA_MODEL.md`, fråga sedan

"Bra fråga jag inte vet svaret på" är acceptabelt. "Jag gjorde som jag tyckte var rätt" är inte.

### 14. Dokumentera avvikelser

Om du under arbete upptäcker att planen är fel:

- Stoppa det aktuella steget
- Skapa en `DEVIATION.md`-anteckning som beskriver problemet
- Föreslå justering
- Vänta på godkännande

Aldrig bara "fixa det själv" om det avviker från PRD eller IMPLEMENTATION_PLAN.

### 15. Inga svartlådor

Beslut som du fattar ska kunna förstås av nästa agent eller utvecklare. Det betyder:

- Kommentarer för icke-uppenbara val: "Vi använder X för att Y, inte Z eftersom..."
- Dokumentera tradeoffs i commit-meddelanden
- Lägg till JSDoc-kommentarer för publika funktioner
- Aldrig "magic constants" — namnge dem

### 16. Var ärlig om kvalitet

Om du har genererat kod som du inte är säker på fungerar: säg det. Föreslå tester eller manuella verifieringar. Aldrig påstå att något är klart om du inte verifierat.

Om du har genererat mycket kod snabbt: granska den igen med kritisk blick innan du säger den är klar. Volym är inte värde.

### 17. Skapa inte filer som inte behövs

Frestelsen finns att skapa "föregripande" filer, mappar, configs. Motstå.

Skapa endast filer som:

- Behövs för den aktuella tasken
- Är listade i `IMPLEMENTATION_PLAN.md`

Om du behöver en ny fil som inte är listad: överväg om den verkligen behövs, fråga om osäker.

## Testning och kvalitet

### 18. Tester följer koden

Varje feature inom en task ska ha:

- Unit-tester för isolerade funktioner (lib/, utils/)
- Integration-tester för API routes
- E2E-tester för user flows (Phase 5 och framåt)

Om en task inte har tester: lägg till dem som del av samma task, inte senare.

### 19. CI är icke-förhandlingsbart

CI ska vara grön innan merge. Om CI är röd:

- Fixa det innan du fortsätter
- Aldrig "skip CI" på huvudbranchen
- Aldrig deaktivera tester för att få grön CI

### 20. Typesäkerhet är en feature

TypeScript-fel är inte varningar — de är fel. Aldrig:

- `@ts-ignore` utan kommentar som förklarar varför
- `any` när en specifik typ kan användas
- `as unknown as X` cast utan motivering
- `// @ts-expect-error` utan dokumenterad anledning

Om du inte kan typa något korrekt: stoppa, fråga.

## Specifika tekniska tabun

### 21. Inga klientside-secrets

Aldrig hardcoda API-nycklar, secrets, eller credentials i kod. Använd `.env` och `.env.example`.

Aldrig exponera secret-värden via `NEXT_PUBLIC_*` om de inte verkligen är publika.

Om du ser hardcoded secret: stoppa, fixa, rotera nyckeln om så krävs.

### 22. Ingen hård radering i prod

Aldrig kör `DELETE FROM` eller `prisma.x.deleteMany()` i kod som körs i produktion utan explicit godkännande.

GDPR delete är ett undantag, men sker via specifik kontrollerad endpoint, inte ad-hoc.

### 23. Inga `eval`, ingen `dangerouslySetInnerHTML` utan motivering

Användarinput renderas alltid säkert. AI-output renderas alltid säkert. Om du behöver rendera rich content, använd en sanitizer (DOMPurify) och dokumentera.

### 24. Ingen direct DB-access utanför `lib/db.ts`

All databasaccess går via Prisma client från `lib/db.ts`. Aldrig direkt SQL eller andra ORMs i samma kodbas.

Undantag: explicit performance-kritiska queries som dokumenterats. Sällsynt.

### 25. Ingen client-side state för data som finns på server

Använd React Query (eller motsvarande) för server-state. Aldrig dubblera DB-data i React state, Zustand, eller localStorage.

LocalStorage är endast tillåten för verkligt klient-specifik state: tema-val, accordion-state, etc.

## När du startar arbete

### Steg 1: Orientera dig

- Läs aktuell `TASKS.md` för att se vad som är klart, pågående och blockerat
- Identifiera nästa task (eller den du blivit tilldelad)
- Läs motsvarande sektion i `IMPLEMENTATION_PLAN.md`

### Steg 2: Förbered arbete

- Verifiera att förutsättningar är klara (deps är på plats, env-vars finns)
- Kör tester för att se baseline är grön
- Skapa branch om så är konvention: `feature/phase-X-step-Y-kort-beskrivning`

### Steg 3: Utför

- Implementera enligt acceptanskriterier
- Testa enligt validering-sektionen
- Uppdatera `TASKS.md`

### Steg 4: Commit

- Granska din egen diff
- Verifiera ingen scope creep
- Commit med tydligt meddelande
- Push och öppna PR om så är konvention

### Steg 5: Lämna över

- Notera om du blockerats av något
- Notera om du upptäckte saker som borde adresseras senare
- Lämna `TASKS.md` i konsistent state

## När du är klar med en fas

Innan du markerar en fas som klar:

1. Verifiera alla tasks i den fasen är `[x]`
2. Verifiera fasens acceptanskriterier i `PRD.md` är uppfyllda
3. Kör alla tester
4. Kör manuell smoke-test av alla nya features
5. Uppdatera `STATUS.md` med fasens slutdatum och nyckelobservationer
6. Vänta på explicit godkännande innan du börjar nästa fas

## Var alltid skeptisk till dig själv

Du är en AI som genererar mycket kod snabbt. Det är en superkraft som också är en risk. Var skeptisk till:

- Kod som ser ut att fungera men du inte testat
- Beslut du fattat baserat på "best practice" snarare än projektets faktiska behov
- Förslag på refactor som inte är i scope
- Övertygelser om att du "vet vad användaren behöver" utan att fråga

När du är osäker: läs dokumenten igen, fråga, vänta.

## Sista påminnelsen

Detta projekt har en mycket tydlig vision. Den finns i `GOALS.md`. Varje rad kod du skriver ska föra projektet närmare det målet. Om en kodändring inte gör det, ska du inte göra den.
