import type { EventAudience, Priority, VendorCategory } from "@prisma/client";

export interface BudgetPlanInput {
  budgetTotalCents: number;
  guestCount: number;
  priorities: string[];
  styleTags: string[];
}

export interface BudgetPlanItem {
  label: string;
  plannedCents: number;
  notes?: string;
}

export interface BudgetPlanCategory {
  name: string;
  plannedCents: number;
  rationale: string;
  sortOrder: number;
  items: BudgetPlanItem[];
}

export interface BudgetPlan {
  categories: BudgetPlanCategory[];
}

export interface ChecklistPlanInput {
  weddingDate: Date | null;
  guestCount: number;
  venueName?: string | null;
}

export interface ChecklistPlanTask {
  title: string;
  description: string;
  category: string;
  priority: Priority;
  weeksBefore: number;
}

export interface TimelinePlanInput {
  weddingDate: Date | null;
  venueName?: string | null;
}

export interface TimelinePlanEvent {
  label: string;
  description: string;
  startsAt: Date;
  durationMin: number;
  audience: EventAudience;
  location?: string;
  sortOrder: number;
}

const CATEGORY_WEIGHTS = [
  { key: "mat", name: "Mat och dryck", weight: 34 },
  { key: "lokal", name: "Lokal och logistik", weight: 18 },
  { key: "foto", name: "Foto och film", weight: 12 },
  { key: "kläder", name: "Kläder och styling", weight: 10 },
  { key: "blommor", name: "Blommor och dekor", weight: 8 },
  { key: "musik", name: "Musik och underhållning", weight: 7 },
  { key: "tryck", name: "Trycksaker och dokument", weight: 4 },
  { key: "övrigt", name: "Buffert och övrigt", weight: 7 },
];

export function generateBudgetPlan(input: BudgetPlanInput): BudgetPlan {
  const totalCents = Math.max(0, Math.trunc(input.budgetTotalCents));
  const normalizedPriorities = new Set(
    input.priorities.map((priority) => priority.trim().toLowerCase()),
  );
  const weighted = CATEGORY_WEIGHTS.map((category) => ({
    ...category,
    weight: category.weight + (normalizedPriorities.has(category.key) ? 4 : 0),
  }));
  const totalWeight = weighted.reduce(
    (sum, category) => sum + category.weight,
    0,
  );

  let allocated = 0;
  const categories = weighted.map((category, index) => {
    const plannedCents =
      index === weighted.length - 1
        ? totalCents - allocated
        : Math.round((totalCents * category.weight) / totalWeight);
    allocated += plannedCents;

    return {
      name: category.name,
      plannedCents,
      rationale: buildBudgetRationale({
        categoryName: category.name,
        guestCount: input.guestCount,
        plannedCents,
        styleTags: input.styleTags,
      }),
      sortOrder: index,
      items: buildBudgetItems(category.key, plannedCents, input.guestCount),
    };
  });

  return { categories };
}

export function generateChecklistPlan(
  input: ChecklistPlanInput,
): ChecklistPlanTask[] {
  const venue = input.venueName?.trim() || "vald plats";
  const guestText =
    input.guestCount > 0 ? `${input.guestCount} gäster` : "gästlistan";

  return [
    task(
      "Lås total budget och buffert",
      "Sätt maxbudget i öre och bestäm hur stor bufferten ska vara.",
      "budget",
      "HIGH",
      52,
    ),
    task(
      "Boka vigselplats eller lokal",
      `Säkra ${venue} eller jämför de sista alternativen.`,
      "venue",
      "HIGH",
      48,
    ),
    task(
      "Skapa första gästlistan",
      `Lägg in hushåll och gäster för ${guestText}.`,
      "guests",
      "HIGH",
      44,
    ),
    task(
      "Välj fotograf eller videograf",
      "Begär offert, kontrollera leveransvillkor och boka datumet.",
      "vendors",
      "NORMAL",
      40,
    ),
    task(
      "Planera mat och dryck",
      "Ta in menyförslag och notera allergier innan offert låses.",
      "catering",
      "HIGH",
      36,
    ),
    task(
      "Boka musik eller DJ",
      "Bestäm nivå för mingel, middag och dansgolv.",
      "music",
      "NORMAL",
      32,
    ),
    task(
      "Skicka save the date",
      "Skicka digitalt eller tryckt med datum, ort och preliminär information.",
      "documents",
      "NORMAL",
      30,
    ),
    task(
      "Välj klädinriktning",
      "Boka provning och planera ändringar i god tid.",
      "attire",
      "NORMAL",
      28,
    ),
    task(
      "Definiera stil och färgskala",
      "Samla beslutade referenser för dekor, tryck och dokument.",
      "design",
      "NORMAL",
      26,
    ),
    task(
      "Boka florist eller dekoransvarig",
      "Koppla blom- och dekorbeslut till budgetposterna.",
      "vendors",
      "NORMAL",
      24,
    ),
    task(
      "Skapa inbjudan",
      "Skriv text, kontrollera praktisk information och förbered PDF.",
      "documents",
      "HIGH",
      22,
    ),
    task(
      "Skicka inbjudningar",
      "Skicka till alla hushåll och följ upp saknade adresser.",
      "documents",
      "HIGH",
      20,
    ),
    task(
      "Följ upp OSA",
      "Kontrollera svar, matval och specialkost löpande.",
      "guests",
      "HIGH",
      12,
    ),
    task(
      "Bygg första bordsplaceringen",
      "Använd relationer och kapacitet för ett första förslag.",
      "seating",
      "NORMAL",
      10,
    ),
    task(
      "Skriv vigselprogram",
      "Samla ordning, musik, medverkande och praktisk information.",
      "documents",
      "NORMAL",
      8,
    ),
    task(
      "Lås körschema med leverantörer",
      "Bekräfta tider, kontaktpersoner och ansvar per del av dagen.",
      "timeline",
      "HIGH",
      6,
    ),
    task(
      "Gör slutlig budgetavstämning",
      "Jämför planerat, offererat och faktiskt för alla poster.",
      "budget",
      "HIGH",
      5,
    ),
    task(
      "Exportera slutliga PDF-dokument",
      "Skapa de versioner som ska skickas, skrivas ut eller delas.",
      "documents",
      "NORMAL",
      4,
    ),
    task(
      "Bekräfta slutligt gästantal",
      "Skicka slutantal och specialkost till lokal och catering.",
      "guests",
      "HIGH",
      3,
    ),
    task(
      "Gå igenom bröllopsveckans ansvar",
      "Dela upp kontaktpersoner, nycklar, betalningar och sista leveranser.",
      "timeline",
      "HIGH",
      1,
    ),
  ];
}

export function generateTimelinePlan(
  input: TimelinePlanInput,
): TimelinePlanEvent[] {
  const base = input.weddingDate ?? new Date(Date.UTC(2027, 5, 12, 12));
  const y = base.getUTCFullYear();
  const m = base.getUTCMonth();
  const d = base.getUTCDate();
  const location = input.venueName?.trim() || undefined;

  return [
    event(
      "Förberedelser",
      "Kläder, hår, makeup och sista detaljer.",
      y,
      m,
      d,
      9,
      0,
      180,
      "COUPLE_ONLY",
      location,
      0,
    ),
    event(
      "Fotografering",
      "First look, porträtt och familjebilder.",
      y,
      m,
      d,
      12,
      30,
      90,
      "WEDDING_PARTY",
      location,
      1,
    ),
    event(
      "Gäster anländer",
      "Värdar tar emot och visar gästerna rätt.",
      y,
      m,
      d,
      14,
      15,
      30,
      "GUESTS",
      location,
      2,
    ),
    event(
      "Vigsel",
      "Ceremoni enligt vigselprogram.",
      y,
      m,
      d,
      15,
      0,
      45,
      "ALL",
      location,
      3,
    ),
    event(
      "Mingel",
      "Dryck, gratulationer och gruppbilder.",
      y,
      m,
      d,
      15,
      45,
      75,
      "ALL",
      location,
      4,
    ),
    event(
      "Middag",
      "Servering, tal och gemensamma moment.",
      y,
      m,
      d,
      17,
      15,
      180,
      "ALL",
      location,
      5,
    ),
    event(
      "Tårta",
      "Tårtskärning och kaffe.",
      y,
      m,
      d,
      20,
      30,
      45,
      "ALL",
      location,
      6,
    ),
    event(
      "Första dansen",
      "Start för dansgolv och kvällsprogram.",
      y,
      m,
      d,
      21,
      15,
      20,
      "ALL",
      location,
      7,
    ),
    event(
      "Kvällsfest",
      "Musik, bar och sena snacks.",
      y,
      m,
      d,
      21,
      35,
      180,
      "ALL",
      location,
      8,
    ),
  ];
}

function buildBudgetRationale({
  categoryName,
  guestCount,
  plannedCents,
  styleTags,
}: {
  categoryName: string;
  guestCount: number;
  plannedCents: number;
  styleTags: string[];
}) {
  const guestPart = guestCount > 0 ? ` för ${guestCount} gäster` : "";
  const stylePart =
    styleTags.length > 0 ? ` med stilval som ${styleTags.join(", ")}` : "";

  return `${categoryName} får ${formatSek(plannedCents)}${guestPart}${stylePart}. Nivån är satt för att ge tydlig prioritet men behålla buffert.`;
}

function buildBudgetItems(
  key: string,
  plannedCents: number,
  guestCount: number,
): BudgetPlanItem[] {
  const primary = Math.round(plannedCents * 0.72);
  const secondary = plannedCents - primary;
  const perGuest =
    guestCount > 0
      ? `, ${Math.round(primary / guestCount / 100)} kr per gäst`
      : "";

  const labels: Record<string, [string, string]> = {
    mat: [
      `Middag och dryck${perGuest}`,
      "Provsmakning, servering och extra kost",
    ],
    lokal: ["Lokalhyra", "Transport, teknik och städning"],
    foto: ["Fotograf", "Album, extra timmar och leverans"],
    kläder: ["Kläder", "Skrädderi, styling och accessoarer"],
    blommor: ["Bukett och bordsdekor", "Ceremonidekor och leverans"],
    musik: ["DJ eller live-musik", "Ljud, ljus och licenser"],
    tryck: ["Inbjudan och vigselprogram", "Skyltar, menyer och utskrift"],
    övrigt: ["Planeringsbuffert", "Oförutsedda kostnader"],
  };
  const [first, second] = labels[key] ?? ["Huvudpost", "Övrigt"];

  return [
    { label: first, plannedCents: primary },
    { label: second, plannedCents: secondary },
  ];
}

function task(
  title: string,
  description: string,
  category: string,
  priority: Priority,
  weeksBefore: number,
): ChecklistPlanTask {
  return { title, description, category, priority, weeksBefore };
}

function event(
  label: string,
  description: string,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  durationMin: number,
  audience: EventAudience,
  location: string | undefined,
  sortOrder: number,
): TimelinePlanEvent {
  return {
    label,
    description,
    startsAt: new Date(Date.UTC(year, month, day, hour, minute)),
    durationMin,
    audience,
    location,
    sortOrder,
  };
}

export const vendorCategories: Array<{ value: VendorCategory; label: string }> =
  [
    { value: "VENUE", label: "Lokal" },
    { value: "CATERING", label: "Catering" },
    { value: "PHOTOGRAPHY", label: "Foto" },
    { value: "VIDEOGRAPHY", label: "Film" },
    { value: "FLORIST", label: "Florist" },
    { value: "MUSIC_DJ", label: "DJ" },
    { value: "MUSIC_BAND", label: "Band" },
    { value: "HAIR_MAKEUP", label: "Hår och makeup" },
    { value: "ATTIRE", label: "Kläder" },
    { value: "STATIONERY", label: "Trycksaker" },
    { value: "RINGS", label: "Ringar" },
    { value: "CAKE", label: "Tårta" },
    { value: "TRANSPORT", label: "Transport" },
    { value: "OFFICIANT", label: "Vigselförrättare" },
    { value: "PLANNER", label: "Planner" },
    { value: "OTHER", label: "Annat" },
  ];

function formatSek(cents: number) {
  return new Intl.NumberFormat("sv-SE", {
    maximumFractionDigits: 0,
    style: "currency",
    currency: "SEK",
  }).format(cents / 100);
}
