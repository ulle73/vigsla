# DATA_MODEL.md

## Designprinciper

1. **Pengar i öre, integer alltid.** Aldrig float. Konvertering till SEK/kr sker enbart i UI.
2. **UUIDs som primärnycklar.** `cuid()` via Prisma. Sorterbara i tid, URL-säkra.
3. **UTC överallt.** Tider lagras i UTC. Konvertering till lokal tid sker i UI.
4. **Soft delete via `deletedAt`.** På user-facing entiteter (Wedding, Guest, Household, Document, User, Vendor, Task, Upload). Inte på operativa (Seat, Payment, AIGeneration, GuestRelation).
5. **JSON för flexibla fält.** Validerade i applikationslagret med Zod.
6. **Inga implicita kaskaderingar utöver onDelete: Cascade.** Soft delete cascade hanteras i app-koden.
7. **Index på vanliga query-paths.** Särskilt FK-kolumner, `deletedAt`, och sammansatta index för admin-queries.

## Tabellöversikt

| Tabell            | Syfte                             | Relation till Wedding        |
| ----------------- | --------------------------------- | ---------------------------- |
| User              | Konto                             | Indirekt via WeddingMember   |
| Wedding           | Projektets rotnod                 | Sig själv                    |
| WeddingMember     | User ↔ Wedding med roll           | Direkt                       |
| Invitation        | Pending inbjudan                  | Direkt                       |
| Household         | Inbjudningsenhet                  | Direkt                       |
| Guest             | Individ inom hushåll              | Indirekt via Household       |
| GuestRelation     | Graf av relationer                | Indirekt                     |
| TableAssignment   | Fysiskt bord                      | Direkt                       |
| Seat              | Sittplats vid bord                | Indirekt via TableAssignment |
| BudgetCategory    | Översta budgetkategori            | Direkt                       |
| BudgetItem        | Konkret budgetpost                | Indirekt                     |
| Payment           | Deluppgörelse                     | Indirekt                     |
| Task              | Checklist-post                    | Direkt                       |
| TimelineEvent     | Körschemaeevent                   | Direkt                       |
| Vendor            | Leverantör                        | Direkt                       |
| Document          | Dokumenttyp                       | Direkt                       |
| DocumentVersion   | Version av dokument               | Indirekt                     |
| Upload            | Filuppladdning                    | Direkt                       |
| AIGeneration      | Logg över AI-anrop                | Direkt                       |
| Account           | Auth.js                           | Indirekt via User            |
| Session           | Auth.js                           | Indirekt via User            |
| VerificationToken | Auth.js                           | Ingen                        |
| WeddingWebsite    | Bröllopshemsida (fas 2 efter MVP) | Direkt                       |

## Detaljerade tabeller

### User

| Fält          | Typ       | Constraint    | Beskrivning                       |
| ------------- | --------- | ------------- | --------------------------------- |
| id            | String    | PK, cuid()    |                                   |
| email         | String    | Unique        |                                   |
| name          | String?   |               | Visningsnamn                      |
| emailVerified | DateTime? |               | Sätts av Auth.js                  |
| image         | String?   |               | Avatar URL                        |
| passwordHash  | String?   |               | Null när bara magic links används |
| locale        | String    | default "sv"  | UI-språk: sv/en/no/da             |
| isStaff       | Boolean   | default false | Ger access till intern admin      |
| createdAt     | DateTime  | default now() |                                   |
| updatedAt     | DateTime  | @updatedAt    |                                   |
| deletedAt     | DateTime? |               | Soft delete                       |

**Index:** email, deletedAt

**Relationer:**

- 1:N → WeddingMember, Account, Session, AIGeneration, Upload, DocumentVersion (som author)
- 1:N → Invitation (som invitedBy)

### Wedding

| Fält                  | Typ       | Constraint    | Beskrivning                      |
| --------------------- | --------- | ------------- | -------------------------------- |
| id                    | String    | PK            |                                  |
| coupleNames           | String    |               | Display-namn: "Anna & Erik"      |
| weddingDate           | DateTime? |               | Kan vara null tidigt i planering |
| venueName             | String?   |               | "Skogås slott"                   |
| venueAddress          | String?   |               |                                  |
| guestCountEstimate    | Int       | default 0     | Från onboarding                  |
| budgetTotalCents      | Int       | default 0     | I öre                            |
| currency              | String    | default "SEK" | ISO 4217                         |
| language              | String    | default "sv"  | Output-språk för AI              |
| styleTags             | Json      | default "[]"  | string[]                         |
| planTier              | PlanTier  | default FREE  | FREE/BASIC/PREMIUM/PASS          |
| stripeCustomerId      | String?   |               | Sätts vid första betalning       |
| stripeSubscriptionId  | String?   |               | Endast för PREMIUM               |
| onboardingCompletedAt | DateTime? |               | Null tills steg 5 körts          |
| createdAt             | DateTime  | default now() |                                  |
| updatedAt             | DateTime  | @updatedAt    |                                  |
| deletedAt             | DateTime? |               | Soft delete                      |

**Index:** deletedAt

**Enum `PlanTier`:** FREE, BASIC, PREMIUM, PASS

**Relationer:**

- 1:N → WeddingMember, Invitation, Household, TableAssignment, BudgetCategory, Task, TimelineEvent, Vendor, Document, Upload, AIGeneration
- 1:1 → WeddingWebsite (fas 2 efter MVP)

### WeddingMember

| Fält        | Typ        | Constraint    | Beskrivning                           |
| ----------- | ---------- | ------------- | ------------------------------------- |
| id          | String     | PK            |                                       |
| userId      | String     | FK → User     |                                       |
| weddingId   | String     | FK → Wedding  |                                       |
| role        | MemberRole |               | OWNER/COLLABORATOR/TOASTMASTER/VIEWER |
| permissions | Json       | default "{}"  | Override per resource                 |
| invitedById | String?    | FK → User     |                                       |
| acceptedAt  | DateTime?  |               | Null tills accepterad                 |
| createdAt   | DateTime   | default now() |                                       |

**Unique:** (userId, weddingId)
**Index:** userId, weddingId

**Enum `MemberRole`:** OWNER, COLLABORATOR, TOASTMASTER, VIEWER

**Permissions-format (JSON):**

```json
{
  "budget": "hidden",
  "guests": "edit",
  "tables": "edit"
}
```

Värden: `"hidden"` (dölj helt), `"read"` (läs men inte ändra), `"edit"` (full). Tom = roll-defaults gäller.

### Invitation

| Fält         | Typ        | Constraint    | Beskrivning               |
| ------------ | ---------- | ------------- | ------------------------- |
| id           | String     | PK            |                           |
| weddingId    | String     | FK → Wedding  |                           |
| email        | String     |               |                           |
| proposedName | String?    |               | För display innan accept  |
| role         | MemberRole |               |                           |
| token        | String     | Unique        | Långrandom, används i URL |
| expiresAt    | DateTime   |               | 14 dagar default          |
| invitedById  | String     | FK → User     |                           |
| createdAt    | DateTime   | default now() |                           |

**Index:** token, weddingId

### Household

| Fält            | Typ         | Constraint                  | Beskrivning          |
| --------------- | ----------- | --------------------------- | -------------------- |
| id              | String      | PK                          |                      |
| weddingId       | String      | FK → Wedding                |                      |
| displayName     | String      |                             | "Familjen Svensson"  |
| address         | String?     |                             | För fysisk inbjudan  |
| primaryEmail    | String?     |                             | Mottar OSA-länk      |
| rsvpStatus      | RsvpStatus  | default PENDING             |                      |
| rsvpDeadline    | DateTime?   |                             |                      |
| rsvpToken       | String?     | Unique                      | Publik länk till OSA |
| invitationGroup | InviteGroup | default CEREMONY_AND_DINNER |                      |
| notes           | String?     |                             |                      |
| createdAt       | DateTime    | default now()               |                      |
| updatedAt       | DateTime    | @updatedAt                  |                      |
| deletedAt       | DateTime?   |                             |                      |

**Index:** weddingId, rsvpToken, deletedAt

**Enum `RsvpStatus`:** PENDING, ACCEPTED, DECLINED, PARTIAL
**Enum `InviteGroup`:** CEREMONY_ONLY, CEREMONY_AND_DINNER, EVENING_ONLY, FULL_WEEKEND

### Guest

| Fält               | Typ        | Constraint      | Beskrivning                                 |
| ------------------ | ---------- | --------------- | ------------------------------------------- |
| id                 | String     | PK              |                                             |
| householdId        | String     | FK → Household  |                                             |
| firstName          | String     |                 |                                             |
| lastName           | String?    |                 | Kan saknas (vänner som bara har förnamn)    |
| ageGroup           | AgeGroup   | default ADULT   |                                             |
| rsvpStatus         | RsvpStatus | default PENDING | Per individ                                 |
| mealChoice         | String?    |                 | Fritext eller refererar till menyalternativ |
| dietaryNotes       | String?    |                 | **GDPR-känsligt**                           |
| accessibilityNotes | String?    |                 | **GDPR-känsligt**                           |
| plusOneAllowed     | Boolean    | default false   |                                             |
| isPlusOne          | Boolean    | default false   |                                             |
| tags               | Json       | default "[]"    | Fritt taggande                              |
| createdAt          | DateTime   | default now()   |                                             |
| updatedAt          | DateTime   | @updatedAt      |                                             |
| deletedAt          | DateTime?  |                 |                                             |

**Index:** householdId, deletedAt

**Enum `AgeGroup`:** ADULT, TEEN, CHILD, INFANT

**Relationer:**

- 1:1 → Seat (optional)
- 1:N → GuestRelation som A eller B

### GuestRelation

| Fält      | Typ          | Constraint    | Beskrivning                     |
| --------- | ------------ | ------------- | ------------------------------- |
| id        | String       | PK            |                                 |
| guestAId  | String       | FK → Guest    | Lägsta id                       |
| guestBId  | String       | FK → Guest    | Högsta id                       |
| kind      | RelationKind |               |                                 |
| weight    | Int          | default 0     | -100 till +100 för seating-algo |
| createdAt | DateTime     | default now() |                                 |

**Unique:** (guestAId, guestBId, kind)
**Index:** guestAId, guestBId

**Enum `RelationKind`:** COUPLE, FAMILY, CLOSE_FRIENDS, MUST_SIT_TOGETHER, PREFER_TOGETHER, PREFER_APART, MUST_SEPARATE

**Konvention:** Normalisera så att `guestAId < guestBId` lexikografiskt. Förhindrar dubbletter.

### TableAssignment

| Fält      | Typ        | Constraint    | Beskrivning          |
| --------- | ---------- | ------------- | -------------------- |
| id        | String     | PK            |                      |
| weddingId | String     | FK → Wedding  |                      |
| label     | String     |               | "Bord 1", "Långbord" |
| capacity  | Int        |               |                      |
| shape     | TableShape | default ROUND |                      |
| positionX | Float?     |               | Floor plan-koordinat |
| positionY | Float?     |               |                      |
| createdAt | DateTime   | default now() |                      |
| updatedAt | DateTime   | @updatedAt    |                      |

**Index:** weddingId
**Enum `TableShape`:** ROUND, LONG, U_SHAPE, SQUARE

### Seat

| Fält     | Typ     | Constraint           | Beskrivning           |
| -------- | ------- | -------------------- | --------------------- |
| id       | String  | PK                   |                       |
| tableId  | String  | FK → TableAssignment |                       |
| guestId  | String? | FK → Guest, Unique   | Null = tom plats      |
| position | Int     |                      | 0-indexed runt bordet |

**Unique:** (tableId, position), guestId
**Index:** tableId

### BudgetCategory

| Fält         | Typ      | Constraint    | Beskrivning             |
| ------------ | -------- | ------------- | ----------------------- |
| id           | String   | PK            |                         |
| weddingId    | String   | FK → Wedding  |                         |
| name         | String   |               | "Mat och dryck"         |
| plannedCents | Int      | default 0     |                         |
| rationale    | String?  |               | AI-genererad förklaring |
| sortOrder    | Int      | default 0     |                         |
| createdAt    | DateTime | default now() |                         |
| updatedAt    | DateTime | @updatedAt    |                         |

**Index:** weddingId

### BudgetItem

| Fält         | Typ        | Constraint          | Beskrivning                      |
| ------------ | ---------- | ------------------- | -------------------------------- |
| id           | String     | PK                  |                                  |
| categoryId   | String     | FK → BudgetCategory |                                  |
| label        | String     |                     | "Trerätters middag, 96 personer" |
| plannedCents | Int        | default 0           | Vad paret tänkte                 |
| quotedCents  | Int?       |                     | Vad leverantör offererat         |
| actualCents  | Int?       |                     | Vad det faktiskt blev            |
| vendorId     | String?    | FK → Vendor         |                                  |
| status       | ItemStatus | default IDEA        |                                  |
| notes        | String?    |                     |                                  |
| createdAt    | DateTime   | default now()       |                                  |
| updatedAt    | DateTime   | @updatedAt          |                                  |

**Index:** categoryId, vendorId
**Enum `ItemStatus`:** IDEA, QUOTED, BOOKED, PAID, CANCELLED

### Payment

| Fält         | Typ           | Constraint      | Beskrivning |
| ------------ | ------------- | --------------- | ----------- |
| id           | String        | PK              |             |
| budgetItemId | String        | FK → BudgetItem |             |
| amountCents  | Int           |                 |             |
| dueDate      | DateTime?     |                 |             |
| paidDate     | DateTime?     |                 |             |
| status       | PaymentStatus | default PLANNED |             |
| notes        | String?       |                 |             |
| createdAt    | DateTime      | default now()   |             |

**Index:** budgetItemId
**Enum `PaymentStatus`:** PLANNED, DUE_SOON, PAID, OVERDUE, REFUNDED

### Task

| Fält         | Typ        | Constraint         | Beskrivning                   |
| ------------ | ---------- | ------------------ | ----------------------------- |
| id           | String     | PK                 |                               |
| weddingId    | String     | FK → Wedding       |                               |
| title        | String     |                    |                               |
| description  | String?    |                    |                               |
| category     | String?    |                    | "venue", "catering"           |
| status       | TaskStatus | default TODO       |                               |
| priority     | Priority   | default NORMAL     |                               |
| dueDate      | DateTime?  |                    |                               |
| weeksBefore  | Int?       |                    | Alternativ till absolut datum |
| assignedToId | String?    | FK → WeddingMember |                               |
| completedAt  | DateTime?  |                    |                               |
| createdAt    | DateTime   | default now()      |                               |
| updatedAt    | DateTime   | @updatedAt         |                               |
| deletedAt    | DateTime?  |                    |                               |

**Index:** weddingId, status, deletedAt
**Enum `TaskStatus`:** TODO, IN_PROGRESS, DONE, BLOCKED
**Enum `Priority`:** LOW, NORMAL, HIGH, URGENT

### TimelineEvent

| Fält                | Typ           | Constraint         | Beskrivning               |
| ------------------- | ------------- | ------------------ | ------------------------- |
| id                  | String        | PK                 |                           |
| weddingId           | String        | FK → Wedding       |                           |
| label               | String        |                    | "Vigsel", "Första dansen" |
| description         | String?       |                    |                           |
| startsAt            | DateTime      |                    | UTC                       |
| durationMin         | Int           | default 30         |                           |
| audience            | EventAudience | default ALL        |                           |
| location            | String?       |                    |                           |
| responsibleMemberId | String?       | FK → WeddingMember |                           |
| sortOrder           | Int           | default 0          |                           |
| createdAt           | DateTime      | default now()      |                           |
| updatedAt           | DateTime      | @updatedAt         |                           |

**Index:** weddingId, startsAt
**Enum `EventAudience`:** COUPLE_ONLY, WEDDING_PARTY, VENDORS, GUESTS, ALL

### Vendor

| Fält         | Typ            | Constraint          | Beskrivning |
| ------------ | -------------- | ------------------- | ----------- |
| id           | String         | PK                  |             |
| weddingId    | String         | FK → Wedding        |             |
| name         | String         |                     |             |
| category     | VendorCategory |                     |             |
| contactName  | String?        |                     |             |
| contactEmail | String?        |                     |             |
| contactPhone | String?        |                     |             |
| website      | String?        |                     |             |
| status       | VendorStatus   | default RESEARCHING |             |
| rating       | Int?           |                     | 1-5         |
| notes        | String?        |                     |             |
| createdAt    | DateTime       | default now()       |             |
| updatedAt    | DateTime       | @updatedAt          |             |
| deletedAt    | DateTime?      |                     |             |

**Index:** weddingId, deletedAt
**Enum `VendorCategory`:** VENUE, CATERING, PHOTOGRAPHY, VIDEOGRAPHY, FLORIST, MUSIC_DJ, MUSIC_BAND, HAIR_MAKEUP, ATTIRE, STATIONERY, RINGS, CAKE, TRANSPORT, OFFICIANT, PLANNER, OTHER
**Enum `VendorStatus`:** RESEARCHING, CONTACTED, QUOTED, BOOKED, DECLINED, COMPLETED

### Document

| Fält      | Typ       | Constraint    | Beskrivning           |
| --------- | --------- | ------------- | --------------------- |
| id        | String    | PK            |                       |
| weddingId | String    | FK → Wedding  |                       |
| docType   | DocType   |               |                       |
| title     | String    |               |                       |
| style     | Json      | default "{}"  | Fonts, colors, layout |
| createdAt | DateTime  | default now() |                       |
| updatedAt | DateTime  | @updatedAt    |                       |
| deletedAt | DateTime? |               |                       |

**Index:** weddingId, deletedAt
**Enum `DocType`:** INVITATION, SAVE_THE_DATE, CEREMONY_PROGRAM, MENU_CARD, WELCOME_LETTER, THANK_YOU_CARD, SEATING_CHART, TIMELINE_VENDORS, TIMELINE_COUPLE, SPEECH_DRAFT, WEBSITE_TEXT, OTHER

**MVP-restriktion:** I MVP stöds endast INVITATION, CEREMONY_PROGRAM, WELCOME_LETTER. Övriga enums finns i schemat för att undvika migrations senare.

### DocumentVersion

| Fält          | Typ         | Constraint    | Beskrivning                   |
| ------------- | ----------- | ------------- | ----------------------------- |
| id            | String      | PK            |                               |
| documentId    | String      | FK → Document |                               |
| versionNumber | Int         |               | Auto-inkrement per document   |
| content       | Json        |               | Strukturerat innehåll         |
| promptUsed    | String?     |               | För "regenerate with changes" |
| pdfUrl        | String?     |               | Genererad PDF i storage       |
| docxUrl       | String?     |               |                               |
| generatedBy   | GeneratedBy | default AI    |                               |
| authorId      | String?     | FK → User     |                               |
| createdAt     | DateTime    | default now() |                               |

**Unique:** (documentId, versionNumber)
**Index:** documentId
**Enum `GeneratedBy`:** AI, USER, AI_USER_EDITED

### Upload

| Fält       | Typ           | Constraint    | Beskrivning           |
| ---------- | ------------- | ------------- | --------------------- |
| id         | String        | PK            |                       |
| weddingId  | String        | FK → Wedding  |                       |
| uploaderId | String        | FK → User     |                       |
| filename   | String        |               | Original-namn         |
| mimeType   | String        |               |                       |
| sizeBytes  | Int           |               |                       |
| storageKey | String        |               | Path i object storage |
| purpose    | UploadPurpose |               |                       |
| metadata   | Json          | default "{}"  |                       |
| createdAt  | DateTime      | default now() |                       |
| deletedAt  | DateTime?     |               |                       |

**Index:** weddingId, deletedAt
**Enum `UploadPurpose`:** GUEST_LIST_IMPORT, FLOOR_PLAN, INSPIRATION, VENDOR_CONTRACT, VENDOR_QUOTE, BRAND_ASSETS, OTHER

### AIGeneration

| Fält        | Typ              | Constraint      | Beskrivning                        |
| ----------- | ---------------- | --------------- | ---------------------------------- |
| id          | String           | PK              |                                    |
| weddingId   | String           | FK → Wedding    |                                    |
| userId      | String           | FK → User       |                                    |
| feature     | String           |                 | "budget_allocation", "seating" etc |
| status      | GenerationStatus | default SUCCESS |                                    |
| input       | Json             |                 | Snapshot av kontext                |
| output      | Json?            |                 | Null vid fel                       |
| errorReason | String?          |                 |                                    |
| model       | String           |                 | "claude-sonnet-4-5"                |
| tokensIn    | Int              | default 0       |                                    |
| tokensOut   | Int              | default 0       |                                    |
| costCents   | Int              | default 0       | Beräknat från tokens               |
| durationMs  | Int              | default 0       |                                    |
| createdAt   | DateTime         | default now()   |                                    |

**Index:** (weddingId, createdAt), (feature, createdAt), status
**Enum `GenerationStatus`:** SUCCESS, VALIDATION_FAILED, MODEL_ERROR, TIMEOUT, RATE_LIMITED

### WeddingWebsite (fas 2 efter MVP)

Inkluderad här för kompletthet men byggs efter MVP-launch.

| Fält              | Typ      | Constraint           | Beskrivning               |
| ----------------- | -------- | -------------------- | ------------------------- |
| id                | String   | PK                   |                           |
| weddingId         | String   | FK → Wedding, Unique |                           |
| slug              | String   | Unique               | URL: /v/[slug]            |
| theme             | String   | default "classic"    |                           |
| customDomain      | String?  |                      |                           |
| published         | Boolean  | default false        |                           |
| passwordProtected | Boolean  | default false        |                           |
| passwordHash      | String?  |                      |                           |
| heroImage         | String?  |                      |                           |
| config            | Json     | default "{}"         | Colors, fonts, layout     |
| sections          | Json     | default "[]"         | Array av typade sektioner |
| views             | Int      | default 0            |                           |
| createdAt         | DateTime | default now()        |                           |
| updatedAt         | DateTime | @updatedAt           |                           |

**Index:** slug

### Auth.js-tabeller (Account, Session, VerificationToken)

Standard Auth.js v5 Prisma adapter-format. Se Auth.js-dokumentation. Vi modifierar inte dessa.

## Exempeldata

### Ett komplett exempelbröllop

**Wedding:**

```json
{
  "id": "wed_clxxxx1",
  "coupleNames": "Anna & Erik",
  "weddingDate": "2026-06-15T15:00:00Z",
  "venueName": "Skogås slott",
  "venueAddress": "Slottsvägen 1, 12345 Skogås",
  "guestCountEstimate": 96,
  "budgetTotalCents": 14000000,
  "currency": "SEK",
  "language": "sv",
  "styleTags": ["minimalist", "romantic", "garden"],
  "planTier": "PASS",
  "onboardingCompletedAt": "2025-12-01T10:23:00Z"
}
```

**WeddingMember (Owner):**

```json
{
  "userId": "usr_anna",
  "weddingId": "wed_clxxxx1",
  "role": "OWNER",
  "acceptedAt": "2025-12-01T10:20:00Z"
}
```

**Household (Familjen Svensson):**

```json
{
  "id": "hh_clxxxx1",
  "weddingId": "wed_clxxxx1",
  "displayName": "Familjen Svensson",
  "address": "Storgatan 5, 11122 Stockholm",
  "primaryEmail": "anna.svensson@example.com",
  "rsvpStatus": "ACCEPTED",
  "invitationGroup": "CEREMONY_AND_DINNER",
  "rsvpToken": "rsvp_abc123def456"
}
```

**Guest (vuxen):**

```json
{
  "id": "gst_clxxxx1",
  "householdId": "hh_clxxxx1",
  "firstName": "Anna",
  "lastName": "Svensson",
  "ageGroup": "ADULT",
  "rsvpStatus": "ACCEPTED",
  "dietaryNotes": "Vegetarian, glutenintolerant"
}
```

**BudgetCategory + BudgetItem:**

```json
// Category
{
  "id": "cat_food",
  "weddingId": "wed_clxxxx1",
  "name": "Mat och dryck",
  "plannedCents": 4900000,
  "rationale": "Mat och dryck är 35% — för 96 gäster på slott är 510 kr per person realistiskt för en trerätters middag med vin.",
  "sortOrder": 0
}

// Item
{
  "id": "itm_dinner",
  "categoryId": "cat_food",
  "label": "Trerätters middag, 96 personer",
  "plannedCents": 3900000,
  "quotedCents": 4080000,
  "status": "QUOTED",
  "vendorId": "vnd_castle_catering"
}
```

**AIGeneration:**

```json
{
  "id": "aig_clxxxx1",
  "weddingId": "wed_clxxxx1",
  "userId": "usr_anna",
  "feature": "budget_allocation",
  "status": "SUCCESS",
  "input": {
    "budget_total_cents": 14000000,
    "guest_count": 96,
    "style_tags": ["minimalist", "romantic", "garden"]
  },
  "output": { "...full proposal..." },
  "model": "claude-sonnet-4-5",
  "tokensIn": 1240,
  "tokensOut": 890,
  "costCents": 18,
  "durationMs": 6230
}
```

## Migrationsstrategi

**Initial migration:**
Komplett schema-skapande från `prisma/schema.prisma`. Detta är Phase 1 task.

**Framtida migrations:**

- Använd `npx prisma migrate dev --name <descriptive>` lokalt
- Granska genererad SQL innan commit
- `npx prisma migrate deploy` i CI för produktion
- Aldrig manuell schema-ändring direkt i prod-DB

**Backwards compatibility:**

- Lägg aldrig till NOT NULL-fält utan default till befintliga tabeller utan migrationssteg som fyller default-värden först
- Vid byte av enum-värden: skapa nytt värde, migrera data, ta bort gammalt — i tre separata migrations
- Vid soft delete-rensning: schemalägg kron-jobb, aldrig manuell DELETE i prod

## GDPR-aspekter

**Känsliga fält:**

- `Guest.dietaryNotes` (kan avslöja religion/sjukdom)
- `Guest.accessibilityNotes` (hälsouppgifter)
- `Household.address` (personuppgift)
- `Household.primaryEmail`, `Guest` (om vi senare lägger till per-guest email)

**Retention policy:**

- Mjukraderad data behålls 30 dagar, sedan hård radering via cron
- Vid uttryckligen begärd radering: omedelbar hård radering inom 30 dagar enligt GDPR
- AIGeneration-loggar behålls 12 månader, sedan anonymiseras (weddingId och userId nullas)

**Export:**

- Användare kan begära komplett export av sin data via `/api/user/data-export`
- Format: JSON-fil med alla bröllop hen är medlem i

**Radering:**

- Användare kan begära radering via `/api/user/data-delete`
- Cascade: alla WeddingMember för användaren raderas
- Om hen är enda OWNER på ett bröllop: blockera tills hen utser ny owner eller raderar bröllopet
