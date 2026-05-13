export type ModuleStatus = "klar" | "pågår" | "saknar data";

export interface WeddingProgressInput {
  onboardingCompleted: boolean;
  budgetCategoryCount: number;
  guestCount: number;
  tableCount: number;
  openTaskCount: number;
  documentCount: number;
  vendorCount: number;
}

export interface WeddingAction {
  href: string;
  title: string;
  label: string;
  description: string;
}

export interface ModuleProgress {
  href: string;
  label: string;
  status: ModuleStatus;
  detail: string;
}

export function getNextWeddingAction(
  input: WeddingProgressInput,
): WeddingAction {
  if (!input.onboardingCompleted) {
    return {
      href: "onboarding",
      title: "Slutför onboarding",
      label: "Fortsätt onboarding",
      description:
        "Komplettera budget, gästantal, plats och stil så arbetsytan kan skapa första planeringen.",
    };
  }

  if (input.budgetCategoryCount === 0) {
    return {
      href: "budget",
      title: "Skapa budget",
      label: "Skapa budgetförslag",
      description:
        "Börja med en budgetram så resten av planeringen kan jämföras mot ett tydligt mål.",
    };
  }

  if (input.guestCount === 0) {
    return {
      href: "gaster",
      title: "Lägg in gäster",
      label: "Öppna gästlistan",
      description:
        "Importera eller lägg till hushåll för att få ordning på OSA, specialkost och bordsplacering.",
    };
  }

  if (input.tableCount === 0) {
    return {
      href: "bordsplacering",
      title: "Skapa bord",
      label: "Bygg bordsplan",
      description:
        "Skapa bord med kapacitet. När borden finns kan Vigsla föreslå en första placering.",
    };
  }

  if (input.documentCount === 0) {
    return {
      href: "dokument",
      title: "Skapa första dokumentet",
      label: "Öppna dokument",
      description:
        "Skapa inbjudan, vigselprogram eller välkomstbrev baserat på er befintliga planering.",
    };
  }

  if (input.openTaskCount > 0) {
    return {
      href: "checklista",
      title: "Beta av nästa uppgift",
      label: "Öppna checklistan",
      description:
        "Fortsätt med de öppna uppgifterna för att hålla planeringen i rätt ordning.",
    };
  }

  if (input.vendorCount === 0) {
    return {
      href: "leverantorer",
      title: "Lägg till leverantörer",
      label: "Öppna leverantörer",
      description:
        "Samla kontaktpersoner, status och anteckningar innan offertarbetet sprids ut.",
    };
  }

  return {
    href: "dokument",
    title: "Finjustera dokumenten",
    label: "Fortsätt i dokument",
    description:
      "Kärnflödet är igång. Nästa högsta värde är att versionera och färdigställa utskick.",
  };
}

export function getModuleStatuses(
  input: WeddingProgressInput,
): ModuleProgress[] {
  return [
    {
      href: "budget",
      label: "Budget",
      status: input.budgetCategoryCount > 0 ? "klar" : "saknar data",
      detail:
        input.budgetCategoryCount > 0
          ? `${input.budgetCategoryCount} kategorier skapade`
          : "Skapa första budgetförslaget",
    },
    {
      href: "gaster",
      label: "Gäster",
      status: input.guestCount > 0 ? "pågår" : "saknar data",
      detail:
        input.guestCount > 0
          ? `${input.guestCount} gäster inlagda`
          : "Importera eller lägg till hushåll",
    },
    {
      href: "bordsplacering",
      label: "Bordsplacering",
      status: input.tableCount > 0 ? "pågår" : "saknar data",
      detail:
        input.tableCount > 0
          ? `${input.tableCount} bord skapade`
          : "Skapa bord innan placering",
    },
    {
      href: "checklista",
      label: "Checklista",
      status: input.openTaskCount > 0 ? "pågår" : "klar",
      detail:
        input.openTaskCount > 0
          ? `${input.openTaskCount} öppna uppgifter`
          : "Inga öppna uppgifter",
    },
    {
      href: "dokument",
      label: "Dokument",
      status: input.documentCount > 0 ? "pågår" : "saknar data",
      detail:
        input.documentCount > 0
          ? `${input.documentCount} dokument sparade`
          : "Skapa första dokumentet",
    },
    {
      href: "leverantorer",
      label: "Leverantörer",
      status: input.vendorCount > 0 ? "pågår" : "saknar data",
      detail:
        input.vendorCount > 0
          ? `${input.vendorCount} kontakter`
          : "Samla leverantörer och status",
    },
  ];
}
