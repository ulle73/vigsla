# PRD — bröllopsplattform

## 1. Bakgrund

Svenska par som planerar bröllop hanterar idag projektet i en blandning av Excel, Google Docs, Canva, Pinterest, mejl och olika fristående gratisverktyg. Ingen av dessa förstår de andra. Information dubblas, beslut tappas. AI-verktyg som ChatGPT kan generera enskilda artefakter (en inbjudningstext, en budgetidé) men saknar projektminne — varje session börjar om från noll.

På marknaden finns stora aktörer som The Knot, Zola, Joy och Bridebook. Dessa är amerikanska/brittiska, marketplace-fokuserade och svaga på lokal kontext. Mindre AI-aktörer som Weddy, Weddie och TheWeddingPlanner.ai finns men har antingen smal scope eller dålig dokumentproduktion. Ingen tydlig kategoriledare i Sverige.

Svensk marknad: 46 431 vigslar 2025, snittkostnad 76 605–125 000 kr. Hög betalningsvilja för verktyg som faktiskt minskar stress. Stark sökefterfrågan på lokala planeringsproblem (bröllopsbudget, bordsplacering, vigselprogram, körschema).

## 2. Problem

Tre konkreta problem MVP löser:

1. **Fragmentering**: paret jonglerar 6+ verktyg utan central översikt
2. **Mental börda**: paret bär hela ansvaret för att hålla ihop information mellan beslut, leverantörer, gäster och dokument
3. **Översättningsglapp**: idéer från sociala medier blir inte konkreta planer; planer blir inte konkreta artefakter (PDF, mejl, scheman)

## 3. Målgrupp

**Primär målgrupp för MVP:**

- Svenska par, 25–40 år
- Planerar själva (ingen fullservice-koordinator)
- 50–150 gäster
- Budget 80 000–250 000 kr
- Digitalt vana
- Bröllop inom 4–18 månader

**Sekundär målgrupp (fas 2+):**

- Toastmasters och planners (som inbjudna collaborators initialt, B2B-kunder senare)
- Venues och bröllopskoordinatorer (B2B)

**Uttryckligen inte målgrupp i MVP:**

- Par som vill ha minimalt eget engagemang och anlitar fullservice
- Internationella par
- Företagsevent som inte är bröllop

## 4. Huvudmål

Inom 6 månader efter lansering:

- 100+ par skapar projekt
- 30%+ slutför onboarding
- 15%+ konverterar till betalande
- 50%+ av betalande exporterar minst ett PDF-dokument
- NPS minst +30 från betalande

## 5. MVP-scope

### Funktioner som ingår i MVP

**Identitet och projekt:**

- E-postbaserad inloggning med magic links
- Skapa bröllopsprojekt via 5-stegs onboarding
- Bjuda in medarbetare (partner, toastmaster, planner) med roll
- Acceptera/avvisa inbjudningar
- Lämna ett projekt

**Budget:**

- AI-genererad budgetfördelning baserat på onboarding-data
- Manuell redigering av kategorier och poster
- Per-post status: idea, quoted, booked, paid
- Tre belopp per post: planerat, offererat, faktiskt
- Total över/under budget-indikator
- Regenerera enskild kategori med justering

**Gäster:**

- Manuell tillägg av household → guests
- CSV/XLSX-import av gäster
- Per-guest fält: namn, åldersgrupp, OSA-status, allergier, anteckningar
- Per-household fält: adress, mejl, OSA-token, inbjudningsgrupp
- Relations-taggning mellan gäster (must_sit_together, must_separate etc)
- Filter och sökning

**Bordsplacering:**

- Skapa bord med kapacitet och form
- AI-förslag på initial bordsplacering baserat på relationer (algoritmiskt, inte LLM)
- Manuell drag-and-drop justering
- Detektera regelbrott (sittplatsöverkrock, regelbrytande relationer)
- Export som PDF

**Checklista och körschema:**

- AI-genererad checklista baserat på datum och format
- Markera tasks som klara
- Tilldela tasks till WeddingMember
- Manuellt tillägg av tasks
- AI-genererat körschema för bröllopsdagen
- Manuell redigering av timeline events

**Dokumentstudio (3 dokumenttyper i MVP):**

- Inbjudan
- Vigselprogram
- Välkomstbrev
- Per dokument: AI-genererad text via prompt + paramfält, manuell redigering, PDF-export
- Versionshistorik

**Leverantörer:**

- Manuell tillägg av leverantörer
- Status, kontaktinfo, anteckningar
- Koppla till budgetposter

**Betalning:**

- Free tier (begränsningar enligt PLAN_LIMITS)
- Wedding Pass (engångsbetalning)
- Premium Monthly
- Stripe checkout för båda
- Webhook-hantering av plan-uppgradering

**Publika gratisverktyg:**

- Budgetkalkylator (utan login)
- Vigselprogram-generator (utan login)
- Bordsplaceringsverktyg (lite-version, utan login)
- Lead capture på alla tre

### Funktioner som INTE ingår i MVP

Listan är lika viktig som inkluderingen.

- **Bröllopshemsida för paret** (kommer i fas 2 efter MVP-launch, inom 3 månader)
- **OSA-flöde för gäster** (kommer i fas 2 tillsammans med bröllopshemsida)
- **Leverantörsmarknadsplats**
- **Native iOS/Android-app** (PWA räcker)
- **Generativ bildproduktion**
- **AI för vows från scratch** (vows-redigering ja, men inte generering)
- **Registry / honeymoon fund**
- **Hotellbokningar för gäster**
- **Tackkort efter bröllopet**
- **Foto-/video-leverantörsportaler**
- **Sociala features (kommentarer, likes, delning)**
- **Flerprojektshantering för en användare** (en användare kan vara medlem i flera bröllop, men UI:t hanterar ett primärt bröllop åt gången i MVP)
- **B2B-funktioner för planners/venues**
- **Internationalisering bortom svenska** (struktur ska stödja det, men endast SV i MVP)
- **Push-notifikationer**
- **Realtids-collaboration** (samtidiga editeringar)

## 6. User flows

### Flow 1: Nytt par skapar projekt

1. Besökare landar på `/` från Google eller social länk
2. Klickar "Skapa bröllop" eller "Kom igång gratis"
3. Anger e-postadress
4. Mottar magic link i mejl
5. Klickar länk → loggas in → landar på onboarding steg 1
6. Steg 1: Namn på partner 1, namn på partner 2, datum (eller "ej bestämt")
7. Wedding-rad skapas i DB efter steg 1
8. Steg 2: Antal gäster, lokaltyp, stad
9. Steg 3: Total budget, top 3 prioriteringar (mat, foto, lokal, musik, blommor, kläder)
10. Steg 4: Stiltaggar (minimalistisk, modern trädgård, soft editorial etc), språk
11. Steg 5: AI genererar budget, checklista, timeline parallellt (visas progress)
12. Redirect till `/app/[weddingId]/oversikt` med fylld dashboard

### Flow 2: Bjuda in toastmaster

1. Owner navigerar till `/app/[weddingId]/installningar/medarbetare`
2. Klickar "Bjud in"
3. Anger e-post, namn (valfritt), väljer roll = TOASTMASTER
4. Invitation-rad skapas, mejl skickas via Resend
5. Toastmaster mottar mejl, klickar länk
6. Landar på `/invitations/[token]` med pre-fylld info om bröllop + roll
7. Om hen har konto: klickar "Acceptera" → WeddingMember skapas → redirect till workspace
8. Om hen inte har konto: skapar konto via magic link → därefter samma

### Flow 3: AI-genererad budget

1. Par i `/app/[weddingId]/budget` (tomt initialt om de hoppat över steg 5)
2. Klickar "Generera budget" eller landar med redan-genererad efter onboarding
3. Loading-state under 4–8 sekunder
4. Förslaget visas som kort per kategori med rationale
5. Par kan: redigera enskild summa inline, regenerera enskild kategori, regenerera hela budgeten med prompt
6. Klickar "Spara" → BudgetCategory och BudgetItem persisteras
7. AIGeneration loggas oavsett

### Flow 4: Ladda upp gästlista

1. Par i `/app/[weddingId]/gaster`
2. Klickar "Importera lista"
3. Drar in CSV/XLSX eller väljer fil
4. Förhandsvisning visar parserad data
5. Mapping-steg: vilken kolumn är förnamn, efternamn, e-post, household, allergi
6. Detect duplicates mot existerande gäster
7. Klickar "Importera 47 gäster i 32 hushåll"
8. Gäster och Households skapas i DB
9. AI föreslår initial relations-taggning (par, familj) som kan accepteras eller redigeras

### Flow 5: Skapa och exportera dokument

1. Par i `/app/[weddingId]/dokument`
2. Klickar "Nytt dokument"
3. Väljer typ: Inbjudan
4. Wizard-steg: ton (formell/varm/lekfull), längd (kort/medel/lång), specialönskemål (fritext)
5. AI genererar utkast med strukturerad innehåll (greeting, body, practical, closing)
6. Par redigerar inline
7. Klickar "Förhandsvisa PDF"
8. PDF renderas server-side med vald stil
9. Par kan ladda ner PDF, regenerera, eller spara som ny version
10. Premium-feature gate på PDF-export för Free tier

### Flow 6: Köpa Wedding Pass

1. Par i Free tier slår i limit (t.ex. försöker exportera PDF)
2. Modal: "PDF-export ingår i Wedding Pass"
3. Klickar "Uppgradera"
4. Landar på `/app/[weddingId]/billing` med två alternativ
5. Väljer Wedding Pass → Stripe Checkout
6. Genomför betalning
7. Stripe webhook uppdaterar Wedding.planTier = PASS
8. Redirect tillbaka med `?upgraded=1`, success-toast
9. PDF-export fungerar nu

## 7. UI/UX-krav

**Generella principer:**

- Svenska som primärspråk i hela UI:t, även backend-fält där paret ser dem
- Mobile-responsive (paret jobbar ibland från mobilen, ofta från dator)
- PWA-installerbar
- Ljus och mörkt tema-stöd
- WCAG 2.1 AA-kompatibilitet
- Inga emojis i UI-strängar (behåll dem för dokumentinnehåll om paret vill)

**Tonläge:**

- Lugnt, professionellt, varmt utan att vara bubbligt
- Inga utropstecken i systemmeddelanden
- Aldrig prata om "ert drömbröllop" eller liknande klyschor
- AI-rationales är faktiska och plainspoken, inte säljande

**Komponentbibliotek:**

- shadcn/ui som bas
- Tailwind för styling
- Lucide för ikoner
- Konsekvent designsystem från första dagen, inte improviserat per sida

**Behörighetsvisning:**

- Funktioner som en roll inte har tillgång till ska _döljas_, inte deaktiveras
- Om en medlem har begränsad åtkomst: visa info-ruta som förklarar att paret begränsat åtkomsten
- Endast OWNER ser betalnings- och medlemsadministration

**AI-feedback:**

- All AI-generering visar loading-state med beskrivande text ("Tänker igenom er budget...")
- Streamad output när möjligt
- "Regenerera"-knapp ska vara prominent, inte gömd
- "Regenerera med justering" som primär flow (textprompt under output)

**Felmeddelanden:**

- Aldrig stack traces eller tekniska felkoder synliga för paret
- Föreslå alltid en åtgärd ("Försök igen", "Kontakta support")

**Saknad data:**

- Tomma listor visar tydliga empty states med call-to-action
- Inte "Inga gäster" utan "Lägg till er första gäst eller importera lista"

## 8. Datakrav

Se `DATA_MODEL.md` för fullständig specifikation. Sammanfattning av huvudentiteterna:

- **User**: konto (e-post, namn, locale, isStaff)
- **Wedding**: projekt (datum, budget, gäster, stil)
- **WeddingMember**: koppling User → Wedding med roll
- **Invitation**: pending invitation med token
- **Household**: enheten som bjuds in (familj eller individ)
- **Guest**: individ inom hushåll
- **GuestRelation**: graf av relationer mellan gäster
- **TableAssignment** och **Seat**: bordsplacering
- **BudgetCategory** och **BudgetItem**: budget med tre belopp (planned, quoted, actual)
- **Payment**: deluppgörelser per BudgetItem
- **Task**: checklist-poster
- **TimelineEvent**: körschema
- **Vendor**: leverantörer
- **Document** och **DocumentVersion**: dokumentstudio
- **Upload**: filuppladdningar
- **AIGeneration**: logg över alla AI-anrop

**Penningsumma**: alltid i öre som integer, aldrig float.
**Tid**: UTC i DB, lokal i UI.
**Soft delete**: på user-facing entiteter via `deletedAt`.

## 9. API/endpoints

API:et byggs som Next.js App Router route handlers under `/app/api/`. Alla endpoints som rör bröllopsdata kallar `requireWeddingAccess()` som första rad.

**Auth (hanteras av Auth.js):**

- `POST /api/auth/signin/email` — skicka magic link
- `GET /api/auth/callback/email` — verifiera magic link
- `POST /api/auth/signout`

**Wedding management:**

- `POST /api/weddings` — skapa nytt bröllop (efter onboarding steg 1)
- `GET /api/weddings/[id]` — hämta bröllopsmetadata
- `PATCH /api/weddings/[id]` — uppdatera bröllopsdata
- `DELETE /api/weddings/[id]` — soft delete (endast OWNER)
- `PATCH /api/weddings/[id]/onboarding-step` — uppdatera onboarding-data

**Medlemmar:**

- `GET /api/weddings/[id]/members` — lista medlemmar
- `POST /api/weddings/[id]/invitations` — skapa inbjudan
- `DELETE /api/weddings/[id]/invitations/[invId]` — återkalla inbjudan
- `POST /api/invitations/[token]/accept` — acceptera inbjudan
- `PATCH /api/weddings/[id]/members/[memberId]` — ändra roll
- `DELETE /api/weddings/[id]/members/[memberId]` — ta bort medlem

**Gäster:**

- `GET /api/weddings/[id]/households` — lista hushåll med gäster
- `POST /api/weddings/[id]/households` — skapa hushåll
- `PATCH /api/weddings/[id]/households/[hhId]` — uppdatera
- `DELETE /api/weddings/[id]/households/[hhId]` — soft delete
- `POST /api/weddings/[id]/guests/import` — CSV/XLSX-import
- `POST /api/weddings/[id]/guests` — manuellt tillägg
- `PATCH /api/weddings/[id]/guests/[guestId]` — uppdatera
- `POST /api/weddings/[id]/guest-relations` — skapa relation
- `DELETE /api/weddings/[id]/guest-relations/[relId]`

**Budget:**

- `GET /api/weddings/[id]/budget` — komplett budget
- `POST /api/weddings/[id]/budget/generate` — AI-generering
- `PATCH /api/weddings/[id]/budget/categories/[catId]` — uppdatera kategori
- `POST /api/weddings/[id]/budget/categories/[catId]/regenerate` — regenerera kategori
- `POST /api/weddings/[id]/budget/items` — skapa post
- `PATCH /api/weddings/[id]/budget/items/[itemId]` — uppdatera
- `DELETE /api/weddings/[id]/budget/items/[itemId]`

**Tasks och timeline:**

- `GET /api/weddings/[id]/tasks`
- `POST /api/weddings/[id]/tasks/generate` — AI-generering av checklista
- `POST /api/weddings/[id]/tasks` — skapa
- `PATCH /api/weddings/[id]/tasks/[taskId]` — uppdatera/markera klar
- `GET /api/weddings/[id]/timeline`
- `POST /api/weddings/[id]/timeline/generate`
- `POST /api/weddings/[id]/timeline/events`
- `PATCH /api/weddings/[id]/timeline/events/[eventId]`

**Bord och seating:**

- `GET /api/weddings/[id]/tables`
- `POST /api/weddings/[id]/tables` — skapa bord
- `PATCH /api/weddings/[id]/tables/[tableId]`
- `POST /api/weddings/[id]/seating/suggest` — algoritmiskt förslag
- `POST /api/weddings/[id]/seating/assign` — sätt gäst på plats

**Dokument:**

- `GET /api/weddings/[id]/documents`
- `POST /api/weddings/[id]/documents` — skapa nytt dokument
- `POST /api/weddings/[id]/documents/[docId]/generate` — AI-generering av version
- `GET /api/weddings/[id]/documents/[docId]/versions/[verId]/pdf` — rendera PDF
- `PATCH /api/weddings/[id]/documents/[docId]/versions/[verId]` — redigera

**Leverantörer:**

- `GET /api/weddings/[id]/vendors`
- `POST /api/weddings/[id]/vendors`
- `PATCH /api/weddings/[id]/vendors/[vendorId]`
- `DELETE /api/weddings/[id]/vendors/[vendorId]`

**Uploads:**

- `POST /api/weddings/[id]/uploads` — get signed upload URL
- `POST /api/weddings/[id]/uploads/confirm` — confirm efter upload

**Billing:**

- `POST /api/billing/checkout` — skapa Stripe checkout-session
- `POST /api/billing/portal` — Stripe customer portal-länk
- `POST /api/billing/webhook` — Stripe webhook (ingen auth, signature-verifierad)

**Publika gratisverktyg:**

- `POST /api/public/budget-calculator` — beräkna utan att spara
- `POST /api/public/ceremony-program-generator` — generera text utan login
- `POST /api/public/lead-capture` — fånga email från gratisverktyg

**Admin (kräver User.isStaff):**

- `GET /api/admin/weddings` — lista alla bröllop
- `GET /api/admin/users` — lista alla användare
- `GET /api/admin/ai-generations` — logg över AI-anrop
- `POST /api/admin/impersonate/[userId]` — för support

## 10. Edge cases

**Onboarding:**

- Användare stänger fliken mitt i — Wedding-rad finns redan, ska kunna återuppta från senast sparade steg
- Användare anger orealistiskt låg budget (under 10 000 kr) — visa varning men tillåt fortsätta
- Användare anger orealistiskt högt gästantal (över 500) — visa varning, anpassa AI-promptar
- Datum i det förflutna — tillåt (för par som redan haft bröllop men vill dokumentera), men varna
- Datum > 5 år bort — tillåt men varna

**Medlemmar:**

- En användare bjuds in till samma bröllop två gånger — andra invitation överskriver den första
- En användare bjuds in men har redan ett konto med annan e-post — invitation matchas på exakt e-post-träff
- OWNER försöker lämna projektet — blockera om hen är enda OWNER, kräv att hen utser ny OWNER först
- OWNER försöker radera bröllopet — kräv text-input av couple_names som bekräftelse

**Gäster:**

- CSV med trasig formatering — visa parserade fel, låt användaren fixa och re-upload
- CSV med 1000+ rader — chunka import, visa progress
- Dubblettgäster vid import — detect via förnamn+efternamn match, låt användaren välja merge eller skip
- Gäst utan efternamn — tillåt (många gäster är vänner som bara går under förnamn)

**Budget:**

- AI-output där kategorisummor inte matchar total — auto-retry upp till 2 gånger, sedan fel
- Användare ändrar manuellt så total överskrids — visa varning men tillåt
- Användare raderar kategori med poster i — fråga om bekräftelse

**Bordsplacering:**

- Fler gäster än sittplatser — visa varning, blockera inte
- Relations-konflikt (must_sit_together men ingen plats tillsammans) — visa varning per konflikt
- Gäst som inte har OSA:t ja men placeras på bord — visa indikator men tillåt

**Dokument:**

- AI-generering timeout (>30s) — visa fel med "försök igen"
- PDF-rendering fail — logga fel, visa supportkontakt
- Användare regenererar dokument 10+ gånger — visa info om rate limit

**Betalning:**

- Stripe webhook tappas/försenas — webhook ska vara idempotent, plan_tier ska kunna sättas retroaktivt via admin
- Användare avbryter checkout — wedding.planTier ändras inte
- Subscription cancellation mid-period — hantera enligt Stripe-event, behåll access tills period_end

**Behörighet:**

- Användare försöker accessa /app/[id] där hen inte är medlem — redirect till /app med felmeddelande
- TOASTMASTER försöker accessa /app/[id]/budget direkt via URL — 403 respons, redirect till oversikt

## 11. Acceptanskriterier (övergripande för MVP)

MVP är klart när:

1. Ett par kan skapa konto, genomföra onboarding (alla 5 steg), och se en fylld dashboard inom 5 minuter från landing page
2. Paret kan bjuda in en toastmaster som har annan vy än paret själva
3. Paret kan importera en CSV med 50 gäster och se dem strukturerade per hushåll
4. AI kan generera en budget som summerar exakt till total budget (validerad)
5. AI kan generera en checklista med minst 20 tasks anpassade till datum
6. Paret kan skapa ett inbjudningsdokument och exportera som PDF
7. Bordsplaceringen kan hantera 80 gäster med relations-constraints utan att krascha
8. Stripe Checkout fungerar end-to-end för både Wedding Pass och Premium
9. Free tier-limits enforced i hela appen
10. Alla AI-anrop loggas i AIGeneration
11. requireWeddingAccess körs på alla skyddade endpoints (säkerhetsrevision)
12. Sverige-specifik svenska genomgående
13. Lighthouse-score: Performance 90+, Accessibility 95+, Best Practices 95+

## 12. Risker

| Risk                                           | Sannolikhet | Påverkan   | Mitigation                                                     |
| ---------------------------------------------- | ----------- | ---------- | -------------------------------------------------------------- |
| AI-kvalitet otillräcklig för betalning         | Medel       | Hög        | Strikt validering, mall-styrning, mänsklig QA på premium       |
| GDPR-överträdelse via gästdata                 | Låg         | Mycket hög | EU-hosting, dataminimering, audit av känsliga fält             |
| Konkurrens från Canva/ChatGPT                  | Hög         | Medel      | Stateful workflow + exportklara leverabler som differentierare |
| Säsongsvariation (vår-sommar dominerar)        | Hög         | Medel      | Lead capture året runt, B2B-expansion                          |
| Stripe webhook-förlust → orättfärdig downgrade | Låg         | Medel      | Idempotenta webhooks + admin-override                          |
| Säkerhetshål via glömd auth-kontroll           | Medel       | Mycket hög | Tvingande pattern + automatiserad lint för endpoints           |
| Hög supportbörda från emotionella kunder       | Medel       | Medel      | Bra onboarding, mallbibliotek, robusta fallbacks               |
| AI-kostnader skenar                            | Medel       | Medel      | PLAN_LIMITS från dag ett, cost tracking i AIGeneration         |

## 13. Öppna frågor

Frågor som inte är besvarade men måste vara det innan eller under bygget:

1. **Namnval.** Kodnamn `brollopsplattform` används tills paret har valt slutgiltigt produktnamn. Påverkar inte arkitektur men måste fastställas före publik launch.
2. **Pricing-nivåer i öre/SEK.** Affärsplanen anger 99–399 kr/mån och 990–2 990 kr/år som spann. Exakta nivåer ska A/B-testas men sätt initialvärden i `lib/billing/config.ts`.
3. **Domännamn.** Måste säkras innan launch. Backup-alternativ behövs.
4. **Resend-domän verifiering.** Måste vara på plats innan första invitation skickas i produktion.
5. **Stockholm vs Frankfurt för Postgres-region.** Båda är EU. Stockholm har lägre latens för svenska användare men färre regioner att replikera till. Default: Stockholm.
6. **Object storage-leverantör.** Cloudflare R2 eller Supabase Storage. Default: Supabase Storage om DB redan ligger på Supabase, annars R2.
7. **CSV-import format.** Stöd Excel-export, Google Sheets-export, generisk CSV. Definiera exakt vilka kolumnnamn som auto-mappas.
8. **Bordsplaceringsalgoritm.** Bibliotek-val (kiwi.js, custom simulated annealing, eller OR-tools wrapper). Default: custom simulated annealing för MVP, ersätt vid problem.
9. **PDF-rendering.** React-PDF eller Puppeteer. Default: React-PDF för enkelhet, byt till Puppeteer om designkraven växer.
10. **Mörkt tema från dag ett eller fas 2?** Tailwind stödjer det trivialt men design-token-arbete behövs. Default: utveckla i ljust tema, lägga till mörkt i fas 4.

---

# Byggfaser

Byggfaserna är _sekventiella med tydliga grindar_. En fas är inte klar förrän dess acceptanskriterier är uppfyllda. Hoppa inte över faser.

## Phase 1: Foundation

**Syfte:** Etablera grundarkitektur som allt annat hängs på. När fasen är klar finns en deployad webbapp där en användare kan logga in, skapa ett bröllopsprojekt, och bjuda in en partner. Inga andra features finns.

**Ska byggas:**

- Next.js-projekt med App Router, TypeScript, Tailwind
- Postgres på Supabase eller Neon (EU-region)
- Prisma med fullständigt schema enligt `DATA_MODEL.md`
- Auth.js v5 med Resend magic links
- Middleware för auth-kontroll
- `requireWeddingAccess()` helper
- Layout-komponenter (root, app, public)
- Login-flöde (sidor + endpoints)
- Onboarding wizard steg 1 (skapar Wedding-rad)
- Settings → Members-sida med invite-flöde
- Invitation acceptance-flöde
- Deployment till Vercel (eller likvärdigt)
- CI-pipeline (linting, type-checking, tester)

**Ska INTE byggas i fas 1:**

- Budget, gäster, seating, tasks, timeline, dokument, leverantörer, betalning
- Onboarding steg 2–5
- Publika gratisverktyg
- Admin-panel (utöver enkel placeholder)
- Bröllopshemsida för paret

**Acceptanskriterier för Phase 1:**

- Användare kan registrera sig via magic link och logga in
- Inloggad användare kan klicka "Skapa bröllop", fylla i namn och datum, och få en Wedding-rad i DB
- Användare kan bjuda in annan e-post som COLLABORATOR
- Inbjuden person mottar mejl, kan acceptera, blir WeddingMember
- Båda kan logga in och se samma bröllop
- Icke-medlem som försöker accessa `/app/[id]` blir redirected
- Alla 22 Prisma-modeller existerar i DB
- Tester finns för: auth flow, invitation flow, requireWeddingAccess
- App är deployad på publik URL
- CI är grön på huvudbranchen

**Filer/mappar som påverkas:**

- `prisma/schema.prisma`
- `auth.ts`, `middleware.ts`
- `lib/auth/wedding.ts`, `lib/db.ts`, `lib/email.ts`
- `app/layout.tsx`, `app/login/`, `app/app/`, `app/invitations/`
- `app/api/auth/`, `app/api/weddings/`, `app/api/invitations/`
- `components/` (basic UI components)
- `.github/workflows/` (CI)

## Phase 2: Core functionality

**Syfte:** Bygga de stateful kärnmodulerna som utgör produktens verkliga värde. AI-orchestreringen införs här. När fasen är klar har paret en användbar planeringsprodukt även utan polerad UX.

**Ska byggas:**

- Onboarding steg 2–5 (gästantal, lokal, budget, stil, AI-generering)
- AI-orchestreringslager (`lib/ai/`)
- BudgetAllocator + budget UI
- ChecklistGenerator + checklista UI
- TimelineSeed + körschema UI
- Manuell gästhantering (households + guests + relations)
- CSV/XLSX-import för gäster
- Bordsplacering med algoritmiskt förslag
- Leverantörshantering (CRUD)
- AIGeneration-loggning
- PLAN_LIMITS och `canGenerate()` enforcement

**Ska INTE byggas i fas 2:**

- Dokumentstudio (kommer i fas 3)
- Stripe-betalning (kommer i fas 3)
- Publika gratisverktyg (kommer i fas 4)
- Bröllopshemsida (kommer efter MVP)
- Mörkt tema, advanced UX

**Acceptanskriterier för Phase 2:**

- Komplett onboarding-flöde fungerar, resulterar i fylld dashboard
- Paret kan generera budget via AI, redigera, regenerera enskild kategori
- Budget-summering validerad (kategorier + buffer = total)
- Paret kan generera checklista och markera tasks som klara
- Paret kan generera körschema och redigera events
- Paret kan importera 50 gäster från CSV utan fel
- Paret kan tagga relations mellan gäster
- Bordsplaceringsalgoritm hanterar 80 gäster och visar förslag
- Paret kan manuellt justera bordsplacering
- Alla AI-anrop loggas i AIGeneration med korrekt token-count
- Free tier-limit på AI-generationer enforced
- Tester finns för alla orchestrators

**Filer/mappar som påverkas:**

- `lib/ai/` (orchestrators, schemas, prompts, context-builders, client)
- `lib/billing/can.ts`, `lib/billing/limits.ts`
- `app/api/weddings/[id]/budget/`, `tasks/`, `timeline/`, `guests/`, `households/`, `tables/`, `seating/`, `vendors/`
- `app/app/[weddingId]/budget/`, `gaster/`, `bordsplacering/`, `checklista/`, `korschema/`, `leverantorer/`
- `app/onboarding/` (steg 2–5)
- `prisma/migrations/` (eventuella tillägg)

## Phase 3: UI/UX

**Syfte:** Lyfta produkten från "funkar" till "känns bra". Dokumentstudio läggs in här eftersom den är UX-tung. Stripe införs eftersom monetiseringsskärmar är UI-arbete.

**Ska byggas:**

- Dokumentstudio: skapa, generera, redigera, PDF-exportera
- Tre dokumenttyper: inbjudan, vigselprogram, välkomstbrev
- DocumentVersion-historik
- Stripe Checkout för Wedding Pass och Premium
- Stripe webhook-hantering
- Billing-sida med plan-uppgradering
- Polerad onboarding-UX med streaming
- Empty states på alla sidor
- Loading states på alla AI-anrop
- Toast notifications för success/error
- Form-validering med tydliga felmeddelanden
- Responsive design verifierad på mobil och tablet
- Tillgänglighetsaudit (WCAG 2.1 AA)
- Felmeddelanden på svenska genomgående

**Ska INTE byggas i fas 3:**

- Mer än tre dokumenttyper (resten kommer post-MVP)
- Bröllopshemsida
- Publika gratisverktyg (fas 4)
- Mörkt tema

**Acceptanskriterier för Phase 3:**

- Paret kan skapa, generera, redigera, PDF-exportera alla tre dokumenttyper
- Stripe Checkout fungerar end-to-end för båda plan-typerna
- Webhook uppdaterar Wedding.planTier korrekt
- Free → Pass-uppgradering låser upp PDF-export
- Lighthouse: Accessibility 95+, Performance 90+
- Inga råa felmeddelanden eller stack traces läcker till UI
- Alla formulär har korrekt validering på svenska
- Mobile-responsivt verifierat på iOS Safari och Android Chrome
- DocumentVersion korrekt versionerad

**Filer/mappar som påverkas:**

- `lib/ai/orchestrators/` (document-generators)
- `lib/pdf/` (templates, renderer)
- `lib/billing/stripe.ts`, `lib/billing/webhooks.ts`
- `app/api/weddings/[id]/documents/`
- `app/api/billing/`
- `app/app/[weddingId]/dokument/`, `billing/`
- `components/` (utbyggnad)

## Phase 4: Automation/integrations

**Syfte:** Bygga ut publika SEO-sidor och gratisverktyg som trafikmotor. Lägga till stödjande automatiseringar. Lead capture-flow.

**Ska byggas:**

- Publik landing page med SEO-optimering
- `/verktyg/brollopsbudget` (gratisverktyg utan login)
- `/verktyg/vigselprogram-generator` (gratisverktyg utan login)
- `/verktyg/bordsplacering` (lite-version utan login)
- Lead capture med email på alla tre
- `/guider/*` med initialt 5 SEO-guider
- `/mallar/*` med initialt 3 mallar
- Sitemap.xml och robots.txt
- Email-flöden via Resend (welcome, upgrade reminders, abandoned onboarding)
- Cron-jobb för: cleanup of expired invitations, RSVP deadlines, daily backups verification
- Open Graph- och Twitter Card-meta för alla publika sidor
- Admin-panel basversion (visa Weddings, Users, AIGenerations)
- Mörkt tema-stöd

**Ska INTE byggas i fas 4:**

- Bröllopshemsida för paret
- Komplett admin-feature-set
- Marknadsplats

**Acceptanskriterier för Phase 4:**

- Alla tre gratisverktyg fungerar utan login
- Email capture fångar 100% av interesserade besökare
- Sitemap genereras automatiskt och innehåller alla publika URL:er
- Cron-jobb körs schemalagt och loggar resultat
- 5 SEO-guider publicerade på svenska
- Welcome-mejl skickas efter signup
- Admin kan se lista av Weddings och drill-in i AIGeneration

**Filer/mappar som påverkas:**

- `app/(public)/page.tsx`, `app/(public)/verktyg/`, `guider/`, `mallar/`
- `app/api/public/`
- `lib/email/templates/`
- `lib/jobs/`
- `app/admin/`
- `app/sitemap.ts`, `app/robots.ts`

## Phase 5: Testing/polish

**Syfte:** Hårdtesta produkten innan launch. Stäng alla edge cases. Optimera prestanda och säkerhet.

**Ska byggas:**

- E2E-tester med Playwright för alla 6 user flows i sektion 6
- Säkerhetsrevision: alla skyddade endpoints kallar requireWeddingAccess
- Last-test: 100 samtidiga användare ska klara dashboard utan fel
- AI-rate limiting per användare (utöver plan-limit)
- Bättre felhantering på AI timeouts och rate limits
- Privacy policy-sida och GDPR-mekanismer (data export, radering)
- Sentry eller motsvarande för error tracking
- Performance-optimering: image optimization, query optimization, caching
- Database backup-rutin verifierad
- Onboarding-emails A/B-testat (eller åtminstone strukturerat för test)
- Support-flöde: kontaktformulär, FAQ, in-app feedback

**Ska INTE byggas i fas 5:**

- Nya features
- Refaktorering som inte krävs för stabilitet

**Acceptanskriterier för Phase 5:**

- Alla E2E-tester gröna
- Säkerhetsrevision genomförd och dokumenterad
- Last-test passerar
- Sentry fångar fel i produktion
- Privacy policy publicerad och granskad
- GDPR data export-funktion fungerar
- GDPR data delete-funktion fungerar (cascade till alla relaterade tabeller)
- Inga kritiska eller högt prioriterade buggar öppna

**Filer/mappar som påverkas:**

- `tests/e2e/`
- `lib/observability/` (sentry config)
- `app/(public)/integritet/`
- `app/api/user/data-export/`, `data-delete/`

## Phase 6: Launch

**Syfte:** Gå live mot betalande svenska kunder.

**Ska byggas:**

- Produktionsmiljö konfigurerad
- DNS, SSL, custom domain
- Stripe i live mode
- Resend i live mode
- Anthropic API key i produktion
- Database read-replica (om budget tillåter)
- Monitoring och alerting (Sentry + Vercel Analytics + custom)
- Launch-checklista genomgången
- Första 10 beta-kunder onboardade manuellt
- Feedback-kanaler etablerade

**Ska INTE byggas i fas 6:**

- Nya features
- Fas 2 av MVP (bröllopshemsida) — det kommer efter launch när produkten är stabil

**Acceptanskriterier för Phase 6:**

- Webbapp är på publik domän
- SSL fungerar
- Stripe live-mode verifierat med riktigt köp
- 10 beta-kunder har skapat projekt utan att stöta på blockerande buggar
- Monitoring fångar avvikelser
- Backup-rutiner körs i produktion
- Privacy policy och Terms of Service publicerade
- Cookie-banner enligt EU-krav
- Support-mejl-adress fungerar
- GO/NO-GO-beslut taget och dokumenterat

**Filer/mappar som påverkas:**

- `.env.production`
- DNS-konfiguration (utanför repot)
- Vercel/host-projektinställningar (utanför repot)
- `app/(public)/integritet/`, `villkor/`
